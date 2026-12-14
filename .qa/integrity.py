from threading import Thread
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright, expect
import json
import os
srv=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory='dist'))
Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p, p.chromium.launch(executable_path=os.getenv('PLAYWRIGHT_CHROMIUM_EXECUTABLE')) as b, TemporaryDirectory() as d:
    c=b.new_page(accept_downloads=True)
    player=b.new_context(accept_downloads=True).new_page()
    url=f'http://127.0.0.1:{srv.server_port}/'
    def click(page,name):page.get_by_role('button',name=name,exact=True).click()
    def save(page,button,file):
        with page.expect_download() as e:click(page,button)
        path=Path(d)/file
        e.value.save_as(path)
        return path
    def check_return(path):
        c.get_by_label('Open a player return').set_input_files(path)
    c.goto(url)
    click(c,'Coach desk')
    click(c,'Create player brief')
    brief=save(c,'Save player brief ↗','brief.json')
    player.goto(url)
    click(player,'Open brief')
    player.get_by_label('Choose a player brief').set_input_files(brief)
    click(player,'Ask for confirmation')
    result=save(player,'Save my return','return.json')
    check_return(result)
    expect(c.get_by_text('0 of 1 matched the plan.')).to_be_visible()
    check_return(result)
    expect(c.get_by_text('0 of 1 matched the plan.')).to_be_visible()
    assert c.locator('.returnlist li').count()==1
    data=json.loads(result.read_text())
    conflict=Path(d)/'conflict.json'
    for edits in ({'call':'stay'},{'role':'Flex'}):
        conflict.write_text(json.dumps(data|edits))
        check_return(conflict)
        expect(c.get_by_text('That return ID has a different call or role. The original was kept.')).to_be_visible()
        expect(c.get_by_text('Anchor · Ask for confirmation',exact=True)).to_be_visible()
        assert c.locator('.returnlist li').count()==1
    c.get_by_label('Question for the player').fill('Second round')
    click(c,'Save as new brief')
    check_return(result)
    expect(c.get_by_text('That return belongs to another brief.')).to_be_visible()
    assert c.locator('.returnlist li').count()==0

    expect(c.get_by_role('heading',name='Saved briefs')).to_be_visible()
    c.reload()
    click(c,'Coach desk')
    click(c,'Reopen Rotate from B?')
    expect(c.get_by_text('Anchor · Ask for confirmation',exact=True)).to_be_visible()
    check_return(result)
    expect(c.get_by_text('0 of 1 matched the plan.')).to_be_visible()
    assert c.locator('.returnlist li').count()==1
    c.reload()
    click(c,'Coach desk')
    expect(c.get_by_text('Anchor · Ask for confirmation',exact=True)).to_be_visible()
    click(c,'Reopen Second round')
    assert c.locator('.returnlist li').count()==0
    c.get_by_text('Use your team’s call names',exact=True).click()
    c.get_by_label('First call').fill('Flash and re-clear')
    c.get_by_label('Second call').fill('Hold crossfire')
    c.get_by_label('Expected call').select_option('stay')
    click(c,'Save as new brief')
    alternate=save(c,'Save player brief ↗','alternate.json')
    fields=json.loads(alternate.read_text())
    assert fields['version']==2 and set(fields)=={'type','version','id','label','rule','signal','calls'}
    click(player,'Open brief')
    player.get_by_label('Open another brief').set_input_files(alternate)
    click(player,'Flash and re-clear')
    alternate_result=save(player,'Save my return','alternate-result.json')
    check_return(alternate_result)
    expect(c.get_by_text('Anchor · Flash and re-clear',exact=True)).to_be_visible()
    expect(c.get_by_text('1 of 1 matched the plan.')).to_be_visible()
    c.get_by_label('Second call').fill('flash and re-clear')
    click(c,'Save as new brief')
    expect(c.get_by_text('Use two different call labels, separate from Ask for confirmation.')).to_be_visible()
    assert c.locator('.returnlist li').count()==1
    c.get_by_label('Question for the player').fill('Play the crossfire?')
    c.get_by_label('Second call',exact=True).fill('Hold crossfire')
    c.get_by_label('What does the player know at the cutoff?').fill('You hear utility from the other lane.')
    c.get_by_label('Compare with and without a callout').check()
    c.get_by_label('Callout in the second round').fill('Teammate confirms two pushing mid.')
    c.get_by_label('Expected call after hearing it').select_option('rotate')
    click(c,'Save as new brief')
    paired=save(c,'Save player brief ↗','paired.json')
    obj=json.loads(paired.read_text())
    assert obj['version']==3 and obj['report']=='Teammate confirms two pushing mid.'
    assert set(obj)=={'type','version','id','label','rule','signal','calls','report'}
    player.get_by_label('Open another brief').set_input_files(paired)
    expect(player.get_by_text('No callout before the cutoff.',exact=False)).to_be_visible()
    assert player.get_by_text('Teammate confirms two pushing mid.',exact=False).count()==0
    click(player,'Flash and re-clear')
    expect(player.get_by_text('Teammate confirms two pushing mid.',exact=False)).to_be_visible()
    assert player.get_by_role('button',name='Save my return',exact=True).count()==0
    click(player,'Flash and re-clear')
    paired_return=save(player,'Save my return','paired-return.json')
    ret=json.loads(paired_return.read_text())
    assert ret['version']==2 and ret['call']==ret['secondCall']=='stay'
    check_return(paired_return)
    expect(c.get_by_text('Next drill: practice the decision after the callout.',exact=True)).to_be_visible()
    check_return(paired_return)
    expect(c.get_by_text('Matching return read. Re-importing it won’t double count.',exact=True)).to_be_visible()
    assert c.locator('.returnlist li').count()==1
    edited=Path(d)/'edited-pair.json'
    edited.write_text(json.dumps(ret|{'secondCall':'rotate'}))
    check_return(edited)
    expect(c.get_by_text('That return ID has a different call or role. The original was kept.',exact=True)).to_be_visible()
    expect(c.get_by_text('Next drill: practice the decision after the callout.',exact=True)).to_be_visible()
    oldret=Path(d)/'wrong-shape.json'
    oldret.write_text(json.dumps({k:v for k,v in (ret|{'version':1}).items() if k!='secondCall'}))
    check_return(oldret)
    expect(c.get_by_text('The return does not match the brief’s number of decisions.',exact=True)).to_be_visible()
    assert c.locator('.returnlist li').count()==1
    player.get_by_label('Open another brief').set_input_files(paired)
    expect(player.get_by_role('button',name='Save my return',exact=True)).to_be_visible()
    phone=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    phone.goto(url)
    expect(phone.get_by_text('You’re holding B.')).to_be_visible()
    click(phone,'Stay on B')
    click(phone,'Try the next round')
    click(phone,'Rotate to A')
    click(phone,'Compare both calls')
    assert phone.get_by_text('Matched the plan').count()==2
    assert phone.evaluate("document.documentElement.scrollWidth <= innerWidth")
    expect(phone.get_by_role("heading",name="Spike called at A")).to_be_in_viewport()
    click(phone,"Show both maps")
    expect(phone.get_by_role("img",name="Spike called at A — you are holding B.")).to_be_visible()
    click(phone,"Hide both maps")
    expect(phone.get_by_role("img",name="Spike called at A — you are holding B.")).to_have_count(0)
    phone.screenshot(path='/tmp/readback-archive-phone.png')
    c.screenshot(path='/tmp/readback-archive-coach.png',full_page=True)
    phone.get_by_role('button',name='Run the rehearsal again').click()
    local_view=phone.locator('.anchor-view').inner_text()
    first_rule=phone.locator('.copy>.muted').inner_text()
    assert "No spike call on comms." in phone.locator('.radio').inner_text()
    click(phone,'Stay on B')
    assert phone.get_by_text('Expected:',exact=False).count()==0
    assert phone.get_by_text('Rehearse the callout',exact=True).count()==0
    click(phone,'Try the next round')
    assert phone.locator('.anchor-view').inner_text()==local_view
    assert phone.locator('.copy>.muted').inner_text()==first_rule
    assert "Spike seen at A." in phone.locator('.radio').inner_text()
    assert phone.get_by_text('0:20',exact=True).count()==1
    click(phone,'Stay on B')
    assert phone.get_by_text('Rehearse the rotation rule',exact=True).count()==0
    click(phone,'Compare both calls')
    a=phone.get_by_role('region',name='Round 1')
    b2=phone.get_by_role('region',name='Round 2')
    expect(a.get_by_role('heading',name='Rehearse the callout')).to_be_visible()
    expect(b2.get_by_role('heading',name='Rehearse the rotation rule')).to_be_visible()
    assert a.get_by_text('Stay on B',exact=True).count()==2
    assert b2.get_by_text('Stay on B',exact=True).count()==1
    assert b2.get_by_text('Rotate to A',exact=True).count()==1
    assert phone.evaluate("document.documentElement.scrollWidth <= innerWidth")
    phone.screenshot(path='/tmp/readback-comms-a-b.png',full_page=True)
    legacy=b.new_page()
    legacy.add_init_script('''localStorage.setItem("readback-workspaces-v1",JSON.stringify({
      brief:{id:"e6b86521-af34-43c8-b2a9-e54cf0bb4509",label:"A saved rehearsal",rule:"Wait for a cue",signal:"Spike spotted",expected:"rotate"},returns:[]}))''')
    legacy.goto(url)
    click(legacy,'Coach desk')
    expect(legacy.get_by_text('Brief: A saved rehearsal · Expected: Rotate to A')).to_be_visible()
    print('PASS: real separate-profile file round trip, legacy migration, archive restoration after reloads, wrong-brief rejection, deduplication, and 390px playthrough.')
