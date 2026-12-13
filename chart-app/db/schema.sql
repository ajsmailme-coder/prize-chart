-- Prize chart: the database behind the app.
-- Two locked tables and three functions. Nothing can read or write the tables directly:
-- every device goes through the functions, which check the family code (and the grown-up PIN where one is needed).
-- Expected failures come back as {"error": "..."} and are never raised, so that a wrong code or PIN is still counted.

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.chart (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,                    -- first part of the family code. Not secret: it finds the row.
  code_hash text not null,                      -- sha256 of the secret part of the family code
  pin_hash text,                                -- bcrypt of the grown-up PIN. Null until one is set.
  pin_fails int not null default 0,
  pin_locked_until timestamptz,
  settings jsonb not null default '{}'::jsonb,  -- prizes, clubs and each child's own settings
  rev bigint not null default 1,                -- goes up by one with every change
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.entry (      -- the diary: one row for each line
  seq bigint generated always as identity primary key,
  chart_id uuid not null references public.chart(id) on delete cascade,
  id text not null,                             -- the line's own id, made on the device, so a retry never doubles it
  body jsonb not null,
  gone boolean not null default false,
  by_grownup boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (chart_id, id)
);

alter table public.chart enable row level security;
alter table public.entry enable row level security;
revoke all on public.chart, public.entry from public, anon, authenticated;

-- Finds the chart for a family code "slug-secret". The secret part is long and random, so it cannot be guessed.
create or replace function public.chart__find(p_code text, out o_id uuid, out o_err text)
language plpgsql security definer set search_path = '' as $$
declare
  v_slug text := split_part(coalesce(p_code, ''), '-', 1);
  v_secret text := substr(coalesce(p_code, ''), length(split_part(coalesce(p_code, ''), '-', 1)) + 2);
  v_hash text;
begin
  select c.id, c.code_hash into o_id, v_hash from public.chart c where c.slug = v_slug;
  if o_id is null or length(v_secret) < 16 or v_hash is distinct from encode(extensions.digest(v_secret, 'sha256'), 'hex') then
    o_id := null; o_err := 'bad_code';
  end if;
end $$;

-- Checks the grown-up PIN. 'ok', 'wrong', 'locked' or 'unset'. Five wrong tries lock it for five minutes.
create or replace function public.chart__pin(p_id uuid, p_pin text) returns text
language plpgsql security definer set search_path = '' as $$
declare c public.chart%rowtype;
begin
  select * into c from public.chart where id = p_id for update;
  if c.pin_hash is null then return 'unset'; end if;
  if c.pin_locked_until is not null and c.pin_locked_until > now() then return 'locked'; end if;
  if p_pin is not null and c.pin_hash = extensions.crypt(p_pin, c.pin_hash) then
    update public.chart set pin_fails = 0, pin_locked_until = null where id = p_id;
    return 'ok';
  end if;
  if c.pin_fails + 1 >= 5 then
    update public.chart set pin_fails = 0, pin_locked_until = now() + interval '5 minutes' where id = p_id;
  else
    update public.chart set pin_fails = c.pin_fails + 1 where id = p_id;
  end if;
  return 'wrong';
end $$;

-- What a device needs to draw the chart.
create or replace function public.chart__state(p_id uuid) returns jsonb
language sql security definer set search_path = '' as $$
  select jsonb_build_object(
    'ok', true, 'rev', c.rev, 'pin', c.pin_hash is not null, 'settings', c.settings,
    'entries', coalesce((select jsonb_agg(e.body order by e.seq) from public.entry e where e.chart_id = c.id and not e.gone), '[]'::jsonb))
  from public.chart c where c.id = p_id
$$;

-- Open the chart. With the rev the device already has, the answer is tiny when nothing has changed.
create or replace function public.chart_open(p_code text, p_rev bigint default 0) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_id uuid; v_err text; v_rev bigint;
begin
  select o_id, o_err into v_id, v_err from public.chart__find(p_code);
  if v_id is null then return jsonb_build_object('error', v_err); end if;
  select rev into v_rev from public.chart where id = v_id;
  if v_rev = p_rev then return jsonb_build_object('ok', true, 'rev', v_rev); end if;
  return public.chart__state(v_id);
end $$;

-- Is this the grown-up PIN?
create or replace function public.chart_pin(p_code text, p_pin text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_id uuid; v_err text; v_res text;
begin
  select o_id, o_err into v_id, v_err from public.chart__find(p_code);
  if v_id is null then return jsonb_build_object('error', v_err); end if;
  v_res := public.chart__pin(v_id, p_pin);
  return jsonb_build_object('ok', v_res = 'ok' or v_res = 'unset', 'pin', v_res);
end $$;

-- Change the chart. p_ops is a list of steps, all done or none:
--   {"t":"add","e":{...}}   a new diary line. Without the PIN only a finished game (0 to 8 points) or a request waiting for a grown-up.
--   {"t":"put","e":{...}}   replace a line (approve a request, change points). PIN.
--   {"t":"del","id":"..."}  take a line out. PIN.
--   {"t":"set","k":"prizes","v":[...]}  prizes, clubs, or a child's settings. PIN.
--   {"t":"pin","v":"1234"}  set the PIN (no PIN needed if none is set yet) or, with null, take it off. PIN.
create or replace function public.chart_apply(p_code text, p_ops jsonb, p_pin text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid; v_err text; v_res text; v_admin boolean := false; v_has_pin boolean;
  op jsonb; e jsonb; t text; i int := 0; v_changed boolean := false; v_n int; v_today int;
begin
  select o_id, o_err into v_id, v_err from public.chart__find(p_code);
  if v_id is null then return jsonb_build_object('error', v_err); end if;
  if jsonb_typeof(p_ops) <> 'array' or jsonb_array_length(p_ops) > 60 or octet_length(p_ops::text) > 200000 then
    return jsonb_build_object('error', 'bad_ops');
  end if;
  perform 1 from public.chart where id = v_id for update;
  select pin_hash is not null into v_has_pin from public.chart where id = v_id;
  if p_pin is not null then
    v_res := public.chart__pin(v_id, p_pin);
    if v_res = 'locked' then return jsonb_build_object('error', 'pin_locked'); end if;
    if v_res = 'wrong' then return jsonb_build_object('error', 'bad_pin'); end if;
    v_admin := v_res = 'ok';
  end if;

  -- First pass: is every step allowed?
  for op in select * from jsonb_array_elements(p_ops) loop
    t := op->>'t'; e := op->'e';
    if t = 'add' or t = 'put' then
      if jsonb_typeof(e) <> 'object' or coalesce(e->>'id', '') !~ '^[A-Za-z0-9_.:-]{1,48}$' or coalesce(e->>'kid', '') !~ '^[a-z]{1,16}$'
         or coalesce(e->>'kind', '') !~ '^[a-z]{1,16}$' or octet_length(e::text) > 4000 then
        return jsonb_build_object('error', 'bad_entry', 'at', i);
      end if;
      if not v_admin then
        if t = 'put' then return jsonb_build_object('error', 'need_pin', 'at', i); end if;
        if jsonb_typeof(e->'points') <> 'number' then return jsonb_build_object('error', 'bad_entry', 'at', i); end if;
        if coalesce(e->'wait' = 'true'::jsonb, false) then
          if (e->>'points')::numeric < 0 or (e->>'points')::numeric > 10 then return jsonb_build_object('error', 'need_pin', 'at', i); end if;
        elsif e->>'kind' = 'game' then
          if (e->>'points')::numeric < 0 or (e->>'points')::numeric > 8 then return jsonb_build_object('error', 'need_pin', 'at', i); end if;
        else
          return jsonb_build_object('error', 'need_pin', 'at', i);
        end if;
      end if;
    elsif t = 'del' then
      if not v_admin then return jsonb_build_object('error', 'need_pin', 'at', i); end if;
      if coalesce(op->>'id', '') = '' then return jsonb_build_object('error', 'bad_ops', 'at', i); end if;
    elsif t = 'set' then
      if not v_admin then return jsonb_build_object('error', 'need_pin', 'at', i); end if;
      if coalesce(op->>'k', '') !~ '^[a-z]{1,16}$' or op->'v' is null or octet_length((op->'v')::text) > 100000 then
        return jsonb_build_object('error', 'bad_ops', 'at', i);
      end if;
    elsif t = 'pin' then
      if v_has_pin and not v_admin then return jsonb_build_object('error', 'need_pin', 'at', i); end if;
      if jsonb_typeof(op->'v') = 'string' and (op->>'v') !~ '^[0-9]{4,8}$' then return jsonb_build_object('error', 'bad_pin_shape', 'at', i); end if;
      if jsonb_typeof(op->'v') not in ('string', 'null') then return jsonb_build_object('error', 'bad_ops', 'at', i); end if;
    else
      return jsonb_build_object('error', 'bad_ops', 'at', i);
    end if;
    i := i + 1;
  end loop;

  -- A device without the PIN can add at most 60 lines a day.
  if not v_admin then
    select count(*) into v_today from public.entry where chart_id = v_id and not by_grownup and created_at > now() - interval '1 day';
    if v_today + jsonb_array_length(p_ops) > 60 then return jsonb_build_object('error', 'too_many'); end if;
  end if;

  -- Second pass: do them.
  for op in select * from jsonb_array_elements(p_ops) loop
    t := op->>'t'; e := op->'e';
    if t = 'add' then
      insert into public.entry (chart_id, id, body, by_grownup) values (v_id, e->>'id', e, v_admin)
        on conflict (chart_id, id) do nothing;
      get diagnostics v_n = row_count;
    elsif t = 'put' then
      update public.entry set body = e, gone = false, updated_at = now() where chart_id = v_id and id = e->>'id' and body is distinct from e;
      get diagnostics v_n = row_count;
    elsif t = 'del' then
      update public.entry set gone = true, updated_at = now() where chart_id = v_id and id = op->>'id' and not gone;
      get diagnostics v_n = row_count;
    elsif t = 'set' then
      update public.chart set settings = jsonb_set(settings, array[op->>'k'], op->'v', true) where id = v_id and settings->(op->>'k') is distinct from op->'v';
      get diagnostics v_n = row_count;
    else
      update public.chart set pin_hash = case when jsonb_typeof(op->'v') = 'string' then extensions.crypt(op->>'v', extensions.gen_salt('bf', 10)) else null end,
        pin_fails = 0, pin_locked_until = null where id = v_id;
      v_n := 1;
    end if;
    if v_n > 0 then v_changed := true; end if;
  end loop;
  if v_changed then update public.chart set rev = rev + 1, updated_at = now() where id = v_id; end if;
  return public.chart__state(v_id);
end $$;

-- Only the three public doors can be called from a device.
revoke all on function public.chart__find(text), public.chart__pin(uuid, text), public.chart__state(uuid) from public, anon, authenticated;
revoke all on function public.chart_open(text, bigint), public.chart_pin(text, text), public.chart_apply(text, jsonb, text) from public;
grant execute on function public.chart_open(text, bigint), public.chart_pin(text, text), public.chart_apply(text, jsonb, text) to anon, authenticated;
