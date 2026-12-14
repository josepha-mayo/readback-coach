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
    click(c,'Replace player brief')
    check_return(result)
    expect(c.get_by_text('That return belongs to another brief.')).to_be_visible()
    assert c.locator('.returnlist li').count()==0
    print('PASS: authentic browser round-trip; identical duplicate ignored; altered role/call rejected; prior brief return rejected after replacement.')
