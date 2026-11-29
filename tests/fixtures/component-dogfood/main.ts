import { mount } from 'svelte';
import Dogfood from './Dogfood.svelte';

const target = document.getElementById('app');
if (target === null) {
  throw new Error('Component dogfood fixture mount target is missing');
}
mount(Dogfood, { target });
