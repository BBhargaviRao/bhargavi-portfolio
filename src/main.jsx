
import React from 'react'
import ReactDOM from 'react-dom/client'

import App from './App.jsx'
import FoldLab from './FoldLab.jsx'

import './fonts.css'
import './index.css'

const isFoldTest =
  window.location.pathname === '/fold-test'

ReactDOM.createRoot(
  document.getElementById('root')
).render(
  <React.StrictMode>
    {isFoldTest ? <FoldLab /> : <App />}
  </React.StrictMode>
)
