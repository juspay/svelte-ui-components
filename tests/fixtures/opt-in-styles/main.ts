import { mount } from 'svelte';
import OptInStyles from './OptInStyles.svelte';

const target = document.getElementById('app');
if (target === null) {
  throw new Error('Opt-in styles fixture mount target is missing');
}
mount(OptInStyles, { target });
