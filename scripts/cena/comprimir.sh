#!/bin/sh
# Comprime os modelos com meshopt: sh scripts/cena/comprimir.sh pasta-dos-glb public/cena
# UV em float porque os mapas entram só no navegador; as malhas do salão também
# guardam a posição em float, já que a cena usa a geometria sem o nó.
for f in "$1"/*.glb; do
  n=$(basename "$f" .glb)
  case $n in piso) continue ;; balanca) s="-si 0.45" ;; trabalho | civil) s="-si 0.6" ;; previdencia | consumidor | temis) s="" ;; *) s="-vpf" ;; esac
  npx -y gltfpack@1.3.0 -i "$f" -o "$2/$n.glb" -cc -kn -km -kv -vtf $s
done
