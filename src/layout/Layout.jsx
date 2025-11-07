import { Outlet } from "react-router-dom";

const Layout = () => {
  return (
    <div className=" bg-bg text-white">
      {/* <Navbar /> */}
      <main>
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;