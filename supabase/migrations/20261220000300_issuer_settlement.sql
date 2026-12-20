alter table public.blockchain_allocations add column submitted_tx_hash text
  check (submitted_tx_hash ~ '^0x[0-9a-f]{64}$');
alter table public.blockchain_allocations add column next_reconcile_at timestamptz not null default now();
create index blockchain_reconcile_due on public.blockchain_allocations(chain_id,contract_address,next_reconcile_at)
  where status='reserved';

create table private.blockchain_challenges (
  transaction_id uuid primary key references public.transactions(id) on delete cascade,
  nonce uuid not null,
  expires_at bigint not null
);
alter table private.blockchain_challenges enable row level security;

create table private.blockchain_issuer_leases (
  chain_id integer not null check (chain_id in (31337,11155111)),
  issuer text not null check (issuer ~ '^0x[0-9a-f]{40}$'),
  lease uuid not null,
  expires_at timestamptz not null,
  primary key (chain_id,issuer)
);
alter table private.blockchain_issuer_leases enable row level security;

create function public.create_blockchain_challenge(p_user_id uuid,p_transaction_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare n uuid := gen_random_uuid(); expiry bigint := extract(epoch from clock_timestamp())::bigint+300;
begin
  if not exists(select 1 from public.transactions where id=p_transaction_id and user_id=p_user_id
    and settlement_mode='blockchain' and status in ('pending','processing')) then
    raise exception 'TRANSACTION_UNAVAILABLE';
  end if;
  insert into private.blockchain_challenges as c(transaction_id,nonce,expires_at)
    values(p_transaction_id,n,expiry)
    on conflict(transaction_id) do update set nonce=excluded.nonce,expires_at=excluded.expires_at
      where c.expires_at<=expiry-3;
  if not found then raise exception 'CHALLENGE_RATE_LIMIT'; end if;
  return jsonb_build_object('nonce',n,'expires',expiry);
end; $$;

create function public.reserve_issuer_purchase(p_user_id uuid,p_transaction_id uuid,p_chain_id integer,
  p_contract text,p_wallet text,p_deadline bigint,p_nonce uuid,p_expires bigint)
returns public.transactions language plpgsql security definer set search_path = '' as $$
begin
  delete from private.blockchain_challenges c
    using public.transactions t
    where c.transaction_id=p_transaction_id and t.id=c.transaction_id and t.user_id=p_user_id
      and c.nonce=p_nonce and c.expires_at=p_expires and c.expires_at>extract(epoch from clock_timestamp());
  if not found then raise exception 'INVALID_BLOCKCHAIN_CHALLENGE'; end if;
  return public.reserve_blockchain_purchase(p_user_id,p_transaction_id,p_chain_id,p_contract,p_wallet,p_deadline);
end; $$;

create function public.claim_blockchain_issuer(p_chain_id integer,p_issuer text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare claimed uuid := gen_random_uuid();
begin
  insert into private.blockchain_issuer_leases as l(chain_id,issuer,lease,expires_at)
    values(p_chain_id,p_issuer,claimed,clock_timestamp()+interval '60 seconds')
    on conflict(chain_id,issuer) do update set lease=excluded.lease,expires_at=excluded.expires_at
      where l.expires_at<=clock_timestamp();
  if not found then return null; end if;
  return claimed;
end; $$;

create function public.record_issuer_submission(p_user_id uuid,p_transaction_id uuid,p_hash text,p_issuer text,p_lease uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare chain integer;
begin
  update public.blockchain_allocations set submitted_tx_hash=p_hash where transaction_id=p_transaction_id
    and user_id=p_user_id and status='reserved' and submitted_tx_hash is null returning chain_id into chain;
  if not found then raise exception 'ALLOCATION_UNAVAILABLE'; end if;
  update private.blockchain_issuer_leases set expires_at=clock_timestamp()+interval '5 seconds'
    where chain_id=chain and issuer=p_issuer and lease=p_lease;
end; $$;

create function public.claim_blockchain_reconciliation(p_chain_id integer,p_contract text)
returns setof public.blockchain_allocations language sql security definer set search_path = '' as $$
  with due as (
    select transaction_id from public.blockchain_allocations where chain_id=p_chain_id and contract_address=p_contract
      and status='reserved' and next_reconcile_at<=clock_timestamp()
    order by next_reconcile_at,transaction_id limit 5 for update skip locked
  )
  update public.blockchain_allocations a set next_reconcile_at=clock_timestamp()+interval '1 minute'
    from due where a.transaction_id=due.transaction_id returning a.*;
$$;

revoke all on function public.create_blockchain_challenge(uuid,uuid),
  public.reserve_issuer_purchase(uuid,uuid,integer,text,text,bigint,uuid,bigint),
  public.claim_blockchain_issuer(integer,text),public.record_issuer_submission(uuid,uuid,text,text,uuid),
  public.claim_blockchain_reconciliation(integer,text)
  from public,anon,authenticated;
grant execute on function public.create_blockchain_challenge(uuid,uuid),
  public.reserve_issuer_purchase(uuid,uuid,integer,text,text,bigint,uuid,bigint),
  public.claim_blockchain_issuer(integer,text),public.record_issuer_submission(uuid,uuid,text,text,uuid),
  public.claim_blockchain_reconciliation(integer,text)
  to service_role;
