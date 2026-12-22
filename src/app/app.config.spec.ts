import { ViewportScroller } from '@angular/common';
import { ApplicationRef, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';

import { appConfig } from './app.config';

@Component({ selector: 'app-config-spec-root', template: '' })
class ConfigSpecRoot {}

describe('appConfig', () => {
  it('scrolls to the fragment anchor after navigation (anchorScrolling enabled)', async () => {
    TestBed.configureTestingModule({ providers: appConfig.providers });
    const viewport = TestBed.inject(ViewportScroller);
    const scrollToAnchor = vi.spyOn(viewport, 'scrollToAnchor').mockImplementation(() => {});
    const router = TestBed.inject(Router);

    // The router scroller is initialised by the bootstrap listener, so bootstrap a stub root.
    const host = document.createElement('app-config-spec-root');
    document.body.appendChild(host);
    TestBed.inject(ApplicationRef).bootstrap(ConfigSpecRoot, host);

    await router.navigateByUrl('/#recursos');
    await new Promise((resolve) => setTimeout(resolve, 100));

    expect(scrollToAnchor.mock.calls.some((call) => call[0] === 'recursos')).toBe(true);
    host.remove();
  });
});
