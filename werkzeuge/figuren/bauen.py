"""python3 werkzeuge/figuren/bauen.py [names]  → modelle/figuren.fig (needs: pip install bpy numpy)"""
import os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER)
import teile, aegis, hollow, goliath, einheiten
FIGUREN = {'trooper': aegis.trooper, 'hound': aegis.hound, 'drifter': hollow.drifter, 'goliath': goliath.goliath,
           'splinter': hollow.splinter, 'screamer': hollow.screamer, 'crawler': hollow.crawler, 'splitter': hollow.splitterling,
           **{n: getattr(einheiten, n) for n in ('bulwark', 'engineer', 'marksman', 'breacher', 'commander', 'warden')}}
nur = sys.argv[1:] or list(FIGUREN)
teile.schreibe(os.path.join(HIER, '../../modelle/figuren.fig') if len(nur) == len(FIGUREN) else '/tmp/figuren.fig', {n: FIGUREN[n] for n in nur})
