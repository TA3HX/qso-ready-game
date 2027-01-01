"""Build the 3D edition: the released game page plus the 3D scene. The flat game and docs/index.html are not touched."""
import os
H=os.path.dirname(os.path.abspath(__file__));rd=lambda p:open(os.path.join(H,p),encoding='utf-8').read()
page=rd('../../docs/index.html')
js='\n(()=>{if(!window.WebGL2RenderingContext)return;\n'+rd('gl.js')+'if(!GLOK)return;\n'+rd('models.js')+rd('layout.js')+rd('scene.js')+'})();\n'
end='\n}\n</script>\n</body></html>'
i=page.rindex('\n}\n</script>');assert page[i:].strip().startswith('}')
page=page[:i]+js+page[i:]
page=page.replace('</head>','<style>'+rd('style.css')+'</style></head>',1)
for a,b in(('const ED3=false;','const ED3=true;'),('<title>QSO Ready Game</title>','<title>QSO Ready Game 3D (Beta)</title>')):
    assert page.count(a)==1,a;page=page.replace(a,b)
# a local copy for the tests and the published page (qsoready.aprsagent.com/3d/)
os.makedirs(os.path.join(H,'../../docs/3d'),exist_ok=True)
for p in('qso-ready-3d.html','../../docs/3d/index.html'):open(os.path.join(H,p),'w',encoding='utf-8',newline='\n').write(page)
print(len(page))
