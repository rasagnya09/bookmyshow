import { Outlet } from 'react-router-dom';

import AppControlBar from './AppControlBar';
import FeatureNavbar from './FeatureNavbar';
export default function Home() {


  return (
    <div>
      <AppControlBar/>
      <FeatureNavbar />
      <Outlet />
      {/* the nested will be displayed here */}

    </div>
  );
}