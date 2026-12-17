import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import App_12 from './App_12'
import { loadPersistedState } from './store/persistence'
import { createAppStore } from './store/store'

const store = createAppStore({ preloadedState: loadPersistedState() })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <App_12 />
    </Provider>
  </StrictMode>,
)