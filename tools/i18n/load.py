import importlib, html
MODS=['tr_static','tr_research_common','tr_research_a','tr_research_b','tr_research_c','tr_research_d']
def load():
    D={'it':{},'fr':{}}; seen={}
    for m in MODS:
        for row in importlib.import_module(m).T:
            en,it,fr=row
            if en in seen and (seen[en]!=(it,fr)): print('CONFLICT',m,en[:60])
            seen[en]=(it,fr); D['it'][en]=it; D['fr'][en]=fr
    return D
