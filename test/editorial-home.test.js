import test from 'node:test';
import assert from 'node:assert/strict';
import { projectEditorialHome } from '../lib/editorial-home.js';

test('editorial projection selects one current lead and a short writing list', () => {
  const articles = [
    { title: 'older', date: '2026-06-01' },
    { title: 'featured', date: '2026-07-01' },
    { title: 'middle', date: '2026-06-15' },
    { title: 'oldest', date: '2026-05-01' },
  ];
  const notebookDays = [
    { date: '2026-07-02', thoughts: [{ id: 't-20260702-0915' }] },
    { date: '2026-07-01', thoughts: [{ id: 't-20260701-1402' }] },
    { date: '2026-06-30', thoughts: [{ id: 't-20260630-0820' }] },
  ];
  const topics = [
    { name: 'quiet systems', path: '/topics/quiet-systems/', count: 4 },
    { name: 'single mention', path: '/topics/single-mention/', count: 1 },
    { name: 'design', path: '/topics/design/', count: 3 },
  ];
  const listening = [
    { track: 'older', artist: 'artist', date: '2026-07-01T12:00:00Z' },
    { track: 'current', artist: 'artist', date: '2026-07-02T12:00:00Z', nowPlaying: true },
  ];
  const home = projectEditorialHome({ articles, notebookDays, topics, listening });

  assert.equal(home.featured.title, 'featured');
  assert.deepEqual(home.recentWriting.map(entry => entry.title), ['middle', 'older', 'oldest']);
  assert.deepEqual(home.recentNotebookDays, notebookDays.slice(0, 2));
  assert.deepEqual(home.developedTopics.map(topic => topic.name), ['quiet systems', 'design']);
  assert.equal(home.listeningLead.track, 'current');
});

test('editorial projection returns a stable empty shape', () => {
  assert.deepEqual(projectEditorialHome(), {
    featured: null,
    recentWriting: [],
    recentNotebookDays: [],
    developedTopics: [],
    listeningLead: null,
  });
});
