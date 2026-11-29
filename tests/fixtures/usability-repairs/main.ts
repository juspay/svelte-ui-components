import { flushSync, mount } from 'svelte';
import Repairs from './Repairs.svelte';

const target = document.getElementById('app');
if (target === null) {
  throw new Error('Usability repair fixture mount target is missing');
}
mount(Repairs, { target });
flushSync();
document.documentElement.dataset.fixtureReady = 'true';
