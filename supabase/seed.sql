-- Reference data only. Reruns never overwrite prices, settings or user accounts.
insert into public.sectors(name,description) values
 ('Banking','Banking & Finance'),('Technology','Technology & Platform'),('Infrastructure','Telecommunication')
on conflict(name) do nothing;
insert into public.companies(ticker,name,sector_id,description)
select v.ticker,v.name,s.id,'Demonstration company reference; no live market connection.' from (values
 ('BBCA','PT Bank Central Asia Tbk','Banking'),('BBRI','PT Bank Rakyat Indonesia (Persero) Tbk','Banking'),
 ('TLKM','PT Telkom Indonesia Tbk','Infrastructure'),('GOTO','PT GoTo Gojek Tokopedia Tbk','Technology')) as v(ticker,name,sector)
join public.sectors s on s.name=v.sector on conflict(ticker) do nothing;
insert into public.equities(company_id,symbol,display_name,current_price,previous_close)
select c.id,v.symbol,v.name,v.price,v.previous from (values
 ('BBCA','Bank Central Asia',8750,8643),('BBRI','Bank Rakyat Indonesia',4120,4086),
 ('TLKM','Telkom Indonesia',2950,2959),('GOTO','GoTo Gojek Tokopedia',50,49)) as v(symbol,name,price,previous)
join public.companies c on c.ticker=v.symbol on conflict(symbol) do nothing;
insert into public.equity_price_history(equity_id,price,recorded_at,is_synthetic)
select e.id,e.current_price * v.factor,'2026-11-24 00:00:00+00'::timestamptz+v.day*interval '1 day',true
from public.equities e cross join (values (0,0.98),(1,0.983),(2,0.99),(3,0.987),(4,0.995),(5,0.993),(6,1.0)) as v(day,factor)
on conflict(equity_id,recorded_at) do nothing;
insert into public.payment_methods(code,name) values ('bca-va','BCA Virtual Account'),('mandiri-va','Mandiri Virtual Account'),('manual-transfer','Bank transfer') on conflict(code) do nothing;
insert into public.app_settings(key,value,description) values
 ('demo_enabled','false','Explicit opt-in required by SQL administrator. Never enable with real-money wallets.'),
 ('trading_rules','{"fee_bps":50,"minimum_amount":10000,"wallet_cap":100000000}','Integer IDR, one token per share, six-decimal quantity precision.'),
 ('market_label','"Simulated prices and synthetic chart samples"','No verified live market provider.')
on conflict(key) do nothing;
