import sys,json
from uuid import UUID
from integrations.callback.ledger import Session,Review
from integrations.callback.adapters import call_tool
db,handle,op,*rest=sys.argv[1:]
s=Session(db,UUID(handle))
try:
    if op=='seed':
        i=int(rest[0])
        s.enqueue(Review(f'DC-C66-FIXTURE-{i:02d}',f'ADOT-001/review/C66-{i}',1000+i,'a'*40,'isolated SDK fixture'))
        print('{"seeded":true}')
    else:
        print(json.dumps(call_tool(s,op,json.loads(rest[0]))))
finally:s.close()

