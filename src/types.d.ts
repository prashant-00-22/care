declare module './pages/Emergency' {
  const Emergency: React.FC;
  export default Emergency;
}

declare module './pages/Hospitals' {
  const Hospitals: React.FC;
  export default Hospitals;
}

declare module './pages/Profile' {
  const Profile: React.FC;
  export default Profile;
}

declare module './pages/Home' {
  const Home: React.FC;
  export default Home;
}

declare module './components/Navbar' {
  const Navbar: React.FC;
  export default Navbar;
}

declare module './reportWebVitals' {
  import { ReportHandler } from 'web-vitals';
  const reportWebVitals: (onPerfEntry?: ReportHandler) => void;
  export default reportWebVitals;
} 