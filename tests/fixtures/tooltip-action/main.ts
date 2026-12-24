import { mount } from 'svelte';
import TooltipAction from './TooltipAction.svelte';

const target = document.getElementById('app');
if (target === null) {
  throw new Error('Tooltip action fixture mount target is missing');
}
mount(TooltipAction, { target });
