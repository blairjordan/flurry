import { Provider as ReduxProvider } from "react-redux"
import Office from "./Office"
import store from "./redux/store"

function App() {
  return (
    <ReduxProvider store={store}>
      <div id="app" className="relative min-h-screen">
        <Office />
      </div>
    </ReduxProvider>
  )
}

export default App
