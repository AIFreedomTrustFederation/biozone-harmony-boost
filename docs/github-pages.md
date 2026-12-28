# GitHub Pages

Permanent address (custom domain):

```text
https://biozoe.aifreedomtrust.com/
```

Former project URL, which GitHub redirects to the address above once the custom domain is set:

```text
https://aifreedomtrustfederation.github.io/biozone-harmony-boost/
```

The Vite build serves from `/`. Installing Biozoe as an app is switched on only at the permanent address (`src/pwa/config.ts`).

## Moving to biozoe.aifreedomtrust.com

Do these in order. Steps 3 and 4 belong together: the custom domain and the root base path must go live within the same few minutes, or the page's files load from the wrong path.

1. **DNS (Grok, Cloudflare):** `CNAME biozoe → aifreedomtrustfederation.github.io`, DNS only (grey cloud) so GitHub can issue the certificate. Add GitHub's domain-verification TXT record for the org so the name cannot be claimed by anyone else.
2. **Check:** `dig +short biozoe.aifreedomtrust.com` returns the GitHub Pages hosts.
3. **Set the custom domain:** repository Settings → Pages → Custom domain `biozoe.aifreedomtrust.com` (or `PUT /repos/AIFreedomTrustFederation/biozone-harmony-boost/pages` with `{"cname": "biozoe.aifreedomtrust.com"}`).
4. **Merge this change** (base path `/`) right after step 3, so the next deploy serves files from the root.
5. **Enforce HTTPS** once GitHub shows the certificate as issued.
6. **Accept:** the site, a deep link such as `/mysterion`, the old github.io address (should redirect), and "Install app" on a phone and a desktop.

**Rollback:** remove the custom domain in Settings → Pages and revert this change; the github.io address works again on the next deploy.

Federation map:

```text
https://aifreedomtrustfederation.github.io/www.aifreedomtrust.com/pages.html
```

### Read-only production acceptance

Run the versioned operator checker after Pages reports a successful deployment:

```sh
python3 scripts/biozoe-production-check.py
python3 -m unittest discover -s tests -p 'test_biozoe_production_checker.py'
```

The checker keeps entry-asset origin policy and first-party MIME checks separate.
An external asset fails origin policy but is never fetched by the checker and
cannot suppress checks of first-party scripts and styles. Browser, warm-cache
offline and physical installation still require separate evidence.
