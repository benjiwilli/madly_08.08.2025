// Mock for react-router-dom
export const Link = ({ children, to, ...props }) => {
  return <a href={to} {...props}>{children}</a>;
};

export const useNavigate = () => {
  return jest.fn();
};

export const useLocation = () => {
  return {
    pathname: '/',
    search: '',
    hash: '',
    state: null
  };
};

export const useParams = () => {
  return {};
};

export const BrowserRouter = ({ children }) => {
  return children;
};

export const Routes = ({ children }) => {
  return children;
};

export const Route = ({ element }) => {
  return element;
};

export const Navigate = ({ to }) => {
  return <div data-testid="navigate" data-to={to} />;
};

export const Outlet = () => {
  return <div data-testid="outlet" />;
};

export const MemoryRouter = ({ children }) => children;
