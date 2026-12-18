import './styles.css';
import { applySettings, go } from './ui/app';
import { titleScreen } from './ui/screens/title';

applySettings();
go(titleScreen);

if (import.meta.env.DEV) {
  import('./dev/balance').then((mod) => {
    Object.assign(window, { __balance: mod.runBalance, __simulate: mod.simulate });
  });
  import('./data/regions').then((mod) => Object.assign(window, { __districts: mod.DISTRICT_MAP }));
}
