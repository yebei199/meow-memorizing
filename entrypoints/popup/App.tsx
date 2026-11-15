import './App.css';
import { VocabularyBook } from '@/entrypoints/popup/popup-main/VocabularyBook';

export default function App() {
  return (
    <div className='app'>
      <VocabularyBook />
      <footer
        style={{
          fontSize: 11,
          color: '#888',
          padding: '8px 0',
        }}
      >
        Meow Memorizing © 2026 yebei199 · AGPL-3.0 ·{' '}
        <a
          href='https://github.com/yebei199/meow-memorizing'
          target='_blank'
          rel='noreferrer'
        >
          Source
        </a>{' '}
        · 不提供任何担保 / provided without warranty
      </footer>
    </div>
  );
}
