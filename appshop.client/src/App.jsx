import React, { Component } from 'react';
import { BrowserRouter, Routes, Route } from "react-router-dom";
import 'bootstrap/dist/css/bootstrap.rtl.min.css';
import { Menu } from './componets/tools/Menu';
import { Home } from './componets/page/Home';
import { Home1 } from './componets/page/Home1';
import { HomeAdmin } from './componets/page/HomeAdmin';
import { Product } from './componets/page/Product';
import { Login } from './componets/page/login';
import { User } from './componets/page/User';
import { Cart } from './componets/page/Cart';
import { ProductList } from './componets/page/ProductList';
import { ProductView } from './componets/page/ProductView';
import { NoAccess } from './componets/page/NoAccess';
import { ForgtoPassword } from './componets/page/ForgtoPassword';
import { Orders } from './componets/page/Orders';
import { LogList } from './componets/page/LogList';
import { VisitList } from './componets/page/VisitList';
import { CommentList} from './componets/page/CommentList';
import  OrderDetails  from './componets/page/OrderDetails';
import AboutUs from './componets/page/AboutUs';
import ContactUs from './componets/page/ContactUs';
import { TrackingCode } from './componets/tools/TrackingCode';
import {MarketPrices} from './componets/page/MarketPrices';
import {ReportProduct} from './componets/page/ReportProduct';
import {ReportProvince} from './componets/page/ReportProvince';
import {CategoryList} from './componets/page/CategoryList';
import {ProductCategory} from './componets/page/ProductCategory';

export default class App extends Component {
  constructor(props) {
    super(props);
  }
  render() {
    return (
      <>
        <BrowserRouter>
          <Routes>
              <Route element={<Menu />}>
              <Route path="/" element={<Home1 />} />
              <Route path="/home" element={<Home1 />} />
              <Route path="/homeAdmin" element={<HomeAdmin />} />
              <Route path="/category/:categoryId" element={<Home />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/login" element={<Login />} />
              <Route path="/user" element={<User />} />
              <Route path="/noAccess" element={<NoAccess />} />
              <Route path="/product" element={<Product />} />
              <Route path="/productFromList/:id" element={<Product isEdit={true} back="list"/>} />
              <Route path="/productFromHome/:id" element={<Product isEdit={true} back="home"/>} />
              <Route path="/productView/:id" element={<ProductView />} />
              <Route path="/productList" element={<ProductList />} />
              <Route path="/visitList" element={<VisitList />} />
              <Route path="/log" element={<LogList />} />
              <Route path="/aboutUs" element={<AboutUs />} />
              <Route path="/contactUs" element={<ContactUs />} />
              <Route path="/forgtoPassword" element={<ForgtoPassword />}/>
              <Route path="/orders" element={<Orders />}/>
              <Route path="/OrderDetails/:id" element={<OrderDetails/>}/>
              <Route path="/commentProductList" element={<CommentList product={true}/>}/>
              <Route path="/commentList" element={<CommentList/>}/>
              <Route path="/marketPrices" element={<MarketPrices/>}/>
              {/* //پرداخت تکراری */}
              <Route path="/payment/repetition/:trackingCode/:refId" element={<TrackingCode type={5}/>}/>
             {/* //پرداخت موفق */}
              <Route path="/payment/success/:trackingCode/:refId" element={<TrackingCode type={2}/>}/>
              {/* //پرداخت ناموفق */}
              <Route path="/payment/failed/:trackingCode" element={<TrackingCode type={3}/>}/>
              {/* //خرید حضوری */}
              <Route path="/successOrder/:trackingCode" element={<TrackingCode type={1}/>}/>
               {/* //خرید انلاین */}
              <Route path="/successOrderOnline/:trackingCode/:key" element={<TrackingCode type={4}/>}/>
              <Route path="/reportProduct" element={< ReportProduct/>}/>
              <Route path="/reportProvince" element={< ReportProvince/>}/>
              <Route path="/categoryList" element={< CategoryList/>}/>
              <Route path="/ProductCategory/:id" element={< ProductCategory/>}/>
            </Route>
          </Routes>

        </BrowserRouter>
      </>
    );
  }
}
