import { PlayerProvider } from './context/PlayerContext'
import Layout from './components/layout/Layout'

export default function App() {
  return (
    <PlayerProvider>
      <Layout />
    </PlayerProvider>
  )
}
