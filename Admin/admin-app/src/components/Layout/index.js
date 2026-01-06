import React from 'react';
import { Container } from 'react-bootstrap';
import Sidebar from './Sidebar';
import Header from './Header';
import './Layout.css';

const Layout = ({ children }) => {
  return (
    <div className="admin-layout">
      <Sidebar />
      <div className="main-content">
        <Header />
        <Container fluid className="content-wrapper">
          {children}
        </Container>
      </div>
    </div>
  );
};

export default Layout;

