"""Refresh the public RRCA snapshot with `npm run import:run-clubs` (no credentials)."""

import json
import re
import time
from datetime import date
from html import unescape
from pathlib import Path
from tempfile import NamedTemporaryFile
from urllib import robotparser
from urllib.parse import parse_qsl, urlencode, urljoin, urlsplit
from urllib.request import Request, urlopen

SOURCE = 'https://www.rrca.org/clubs/'
AGENT = 'AnystrideDirectory/1.0 (+https://anystride.com/editorial)'
OUTPUT = Path(__file__).resolve().parents[1] / 'src/data/run-clubs.generated.json'
# Only group municipalities and neighborhoods we can place in these cities.
CITIES = [
    ('Atlanta', 'GA', []), ('Austin', 'TX', []), ('Chicago', 'IL', []),
    ('Denver', 'CO', []), ('Houston', 'TX', []),
    ('Los Angeles', 'CA', ['Encino', 'Venice', 'Woodland Hills', 'San Pedro', 'North Hollywood']),
    ('New York', 'NY', ['Brooklyn', 'Bronx', 'Queens', 'Staten Island', 'Manhattan',
                        'Astoria', 'Long Island City', 'Jamaica', 'Rego Park', 'Ridgewood']),
    ('Portland', 'OR', []), ('San Diego', 'CA', []), ('San Francisco', 'CA', []),
    ('Seattle', 'WA', []), ('Washington', 'DC', []),
]

# Apply reviewed exceptions only while RRCA still lists the old destination.
# When a club updates its record, the new URL takes precedence on the next import.
WEBSITE_CORRECTIONS = {
    ('lago-vista-athletics', 'lagoruns.com'): None,
    ('startline-runners', 'www.startlinerunners.com'): 'https://www.eventbrite.com/o/startline-runners-31156520587',
    ('west-end-running-club', 'westend.ffprunningclubs.org'): None,
    ('lunge-run-club', ''): 'https://lungerunclub.co/',
    ('team-red-lizard', 'www.redlizardrunning.com'): 'https://redlizardrunning.com/group-runs/',
    ('houston-area-road-runners-association', 'www.harra.org'): 'https://harra.org/',
}


def text(markup):
    return ' '.join(unescape(re.sub(r'<[^>]+>', ' ', markup)).split())


def index_rows(page):
    table = re.search(r'<table\b[^>]*\bid="tblClubs"[^>]*>(.*?)</table>', page, re.S | re.I)
    if not table:
        raise ValueError('RRCA club table missing')
    for row in re.findall(r'<tr\b[^>]*>(.*?)</tr>', table[1], re.S | re.I):
        cells = re.findall(r'<td\b[^>]*>(.*?)</td>', row, re.S | re.I)
        if not cells:
            continue
        if len(cells) != 4:
            raise ValueError('Unexpected RRCA club table columns')
        link = re.search(r'href="(/club/[a-z0-9-]+/)"', cells[0], re.I)
        if link and text(cells[3]) == 'US':
            yield text(cells[0]), text(cells[1]), text(cells[2]), link[1]


def website_from_profile(page):
    # RRCA puts the member's website in profile-info, alongside its postal address.
    # Only extract the public website. A club with no website still has an RRCA profile.
    info = re.search(r'<div\b[^>]*class="[^"]*\bprofile-info\b[^"]*"[^>]*>(.*?)</ul>', page, re.S | re.I)
    if not info:
        raise ValueError('RRCA club profile structure changed')
    for href in re.findall(r'<a\b[^>]*\bhref="([^"]+)"', info[1], re.I):
        candidate = unescape(href).strip()
        if candidate.lower().startswith('www.'):
            candidate = 'https://' + candidate
        url = urlsplit(candidate)
        if (url.scheme in ('http', 'https') and url.hostname and '.' in url.hostname
                and not url.username and not url.password and not re.search(r'[\s<>\\]', candidate)):
            return candidate
    return None


def organizer_url(slug, website):
    url = urlsplit(website or '')
    correction = (slug, url.hostname or '')
    if correction in WEBSITE_CORRECTIONS:
        return WEBSITE_CORRECTIONS[correction]
    if not website:
        return None
    query = [(key, value) for key, value in parse_qsl(url.query, keep_blank_values=True)
             if not key.startswith('utm_') and key != 'igsh']
    return url._replace(scheme='https', query=urlencode(query)).geturl()


def download(url):
    request = Request(url, headers={'User-Agent': AGENT})
    with urlopen(request, timeout=25) as response:
        return response.read().decode('utf-8')


def import_directory():
    robots_url = urljoin(SOURCE, '/robots.txt')
    rules = robotparser.RobotFileParser(robots_url)
    rules.parse(download(robots_url).splitlines())
    delay = max(1, rules.crawl_delay(AGENT) or 0)

    def fetch(url):
        if not rules.can_fetch(AGENT, url):
            raise ValueError(f'Source disallows fetching {url}')
        time.sleep(delay)
        return download(url)

    locations = {(state, area.casefold()): (name, area) for name, state, areas in CITIES
                 for area in [name, *areas]}
    cities = {name: {'name': 'Washington, DC' if state == 'DC' else name, 'state': state,
                     'slug': 'washington-dc' if state == 'DC' else name.lower().replace(' ', '-'),
                     'clubs': []} for name, state, _ in CITIES}
    seen_profiles = set()
    for club, place, state, path in index_rows(fetch(SOURCE)):
        location = locations.get((state, place.casefold()))
        if not location or path in seen_profiles:
            continue
        name, locality = location
        url = urljoin(SOURCE, path)
        slug = path.split('/')[2]
        website = organizer_url(slug, website_from_profile(fetch(url)))
        seen_profiles.add(path)
        clubs = cities[name]['clubs']
        # A shared platform or parent organization's website alone is not a duplicate.
        if website and any(item.get('website', '').rstrip('/') == website.rstrip('/')
                           and item['name'].casefold().removesuffix(' club') == club.casefold().removesuffix(' club')
                           for item in clubs):
            continue
        clubs.append({'name': club, 'locality': locality, 'slug': slug,
                      'source': url, **({'website': website} if website else {})})

    for city in cities.values():
        if not city['clubs']:
            raise ValueError(f"No clubs found for {city['name']}. Review the source before replacing the snapshot.")
        city['clubs'].sort(key=lambda item: item['name'].casefold())
    snapshot = {'source': SOURCE, 'checkedOn': date.today().isoformat(), 'cities': list(cities.values())}
    with NamedTemporaryFile('w', dir=OUTPUT.parent, delete=False, encoding='utf-8') as temp:
        json.dump(snapshot, temp, indent=2, ensure_ascii=False)
        temp.write('\n')
    Path(temp.name).chmod(0o644)
    Path(temp.name).replace(OUTPUT)
    count = sum(len(city['clubs']) for city in cities.values())
    print(f'Imported {count} clubs in {len(cities)} cities.')


if __name__ == '__main__':
    import_directory()
