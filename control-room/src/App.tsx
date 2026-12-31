import { ControlCenter } from "./components/ControlCenter";

/**
 * Standalone entry point. In the final CHRONOS split-screen, mount
 * <ControlCenter /> inside the left 60% column instead of <App />.
 */
export default function App() {
  return <ControlCenter />;
}
