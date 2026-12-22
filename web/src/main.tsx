import './index.css'
import { loadLanguage } from './i18n'

void loadLanguage().then(ready => ready && import('./bootstrap'))
