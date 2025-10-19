tables and tables schemas


-- contacts table:
create table public.contacts (
  id bigint not null,
  phone_contact bigint null,
  first_name text null,
  last_name text null,
  city text null,
  constraint contacts_pkey primary key (id),
  constraint contacts_id_key unique (id)
) TABLESPACE pg_default;

-- user_search table:
create table public.user_search (
  id uuid not null default gen_random_uuid (),
  session_id character varying(255) null,
  phone_number character varying(20) null,
  email character varying(255) null,
  ip_address character varying(45) null,
  status character varying(50) null default 'pending'::character varying,
  found boolean null default false,
  payment_intent_id character varying(255) null,
  amount_paid integer null,
  searched_at timestamp with time zone null default now(),
  paid_at timestamp with time zone null,
  expires_at timestamp with time zone null,
  result_sent_at timestamp with time zone null,
  first_name character varying(255) null,
  last_name character varying(255) null,
  city character varying(255) null,
  order_number character varying(10) null,
  constraint user_search_pkey primary key (id)
) TABLESPACE pg_default;

create index IF not exists idx_user_search_session on public.user_search using btree (session_id) TABLESPACE pg_default;

create index IF not exists idx_user_search_status on public.user_search using btree (status) TABLESPACE pg_default;

create index IF not exists idx_user_search_payment_intent on public.user_search using btree (payment_intent_id) TABLESPACE pg_default;

create index IF not exists idx_user_search_phone on public.user_search using btree (phone_number) TABLESPACE pg_default;

create index IF not exists idx_user_search_email on public.user_search using btree (email) TABLESPACE pg_default;

create index IF not exists idx_user_search_first_name on public.user_search using btree (first_name) TABLESPACE pg_default;

create index IF not exists idx_user_search_last_name on public.user_search using btree (last_name) TABLESPACE pg_default;

create index IF not exists idx_user_search_order_number on public.user_search using btree (order_number) TABLESPACE pg_default;