#!/bin/sh
# Assembles index.html: head.html + body.html with game.js inlined.
node --check game.js || exit 1
python3 -c "
b=open('body.html').read().replace('<script src=\"game.js\"></script>','<script>\n'+open('game.js').read()+'</script>')
open('index.html','w').write(open('head.html').read()+b)"
