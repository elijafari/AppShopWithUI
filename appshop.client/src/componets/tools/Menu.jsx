import React, { Component } from "react";
import "../../../node_modules/bootstrap/dist/css/bootstrap.min.css";
import { Outlet } from "react-router-dom";
import { FaShoppingCart, FaUserCircle } from "react-icons/fa";
import { ButtonRoute } from "./ButtonRoute";
import {
  NotificationContainer,
} from "react-notifications";
import "react-notifications/lib/notifications.css";
import { parseJwt } from "../Utility";
import Watch from "./watch";

export class Menu extends Component {
  constructor(props) {
    super(props);
    this.state = {
      sum: 0,
      isLoging: false,
      isAdmin: false,
      user: null,
      isOpen: false, // ✅ کنترل باز/بسته شدن منو
    };
  }

  componentDidMount() {
    this.interval = setInterval(() => {
      let array = JSON.parse(localStorage.getItem("selectedItem"));
      let token = localStorage.getItem("token");
      let user = parseJwt(token);
      let sum = 0;
      if (array && array.length > 0) {
        for (let item of array) {
          sum += item.count;
        }
      }
      this.setState({
        sum,
        user,
        isLoging: user != null,
        isAdmin: user != null && user.role === "Admin",
      });
    }, 1000);
  }

  componentWillUnmount() {
    clearInterval(this.interval);
  }

  toggleMenu = () => {
    this.setState({ isOpen: !this.state.isOpen });
  };

  logout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  render() {
    return (
    <>
{/* هدر اصلی */}
<header
  className="sticky-top shadow-sm"
  style={{
    fontFamily: "Vazirmatn",
    zIndex: 1030,
    backgroundColor: "#fff",
    borderBottom: "1px solid #eee"
  }}
>
  <div className="container py-3">
    <div className="row align-items-center">

      {/* لوگو و نام فروشگاه */}
      <div className="col-12 col-md-3 mb-3 mb-md-0">
        <div className="d-flex align-items-center justify-content-center justify-content-md-start">
          <img
            src="/icon-48.png"
            alt="ElectroEJ"
            style={{
              width: "52px",
              height: "52px",
              objectFit: "contain",
              marginLeft: "10px"
            }}
          />

          <div className="text-end">
            <div style={{
              fontSize: "21px",
              fontWeight: "800",
              color: "#292929",
              lineHeight: "1.5"
            }}>
              ElectroEJ
            </div>

            <small style={{
              color: "#888",
              fontSize: "11px"
            }}>
              فروشگاه اینترنتی الکتروایجی
            </small>
          </div>
        </div>
      </div>

      {/* عنوان فروشگاه */}
      <div className="col-12 col-md-6 text-center mb-3 mb-md-0">
        <h5 className="fw-bold mb-2" style={{ color: "#333" }}>
          خرید آنلاین لوازم الکتریکی
        </h5>

        <div style={{
          color: "#777",
          fontSize: "13px"
        }}>
          خرید آسان و سریع انواع تجهیزات و قطعات برقی و روشنایی
        </div>
      </div>

      {/* سبد خرید و ورود */}
      <div className="col-12 col-md-3">
        <div className="d-flex justify-content-center justify-content-md-end align-items-center gap-2">

          <a
            href="/cart"
            className="btn position-relative"
            style={{
              border: "1px solid #ddd",
              backgroundColor: "#fff",
              color: "#05691e",
              borderRadius: "10px",
              padding: "9px 14px"
            }}
            title="سبد خرید"
          >
            <FaShoppingCart size={19} />

            {this.state.sum > 0 && (
              <span
                className="position-absolute badge rounded-pill bg-danger"
                style={{
                  top: "-7px",
                  right: "-7px",
                  fontSize: "10px"
                }}
              >
                {this.state.sum.toLocaleString("fa-IR")}
              </span>
            )}
          </a>

          {!this.state.isLoging ? (
            <ButtonRoute
              title="ورود / ثبت نام"
              link="/login"
              className="btn btn-warning"
            />
          ) : (
            <div className="dropdown">

              <button
                className="btn dropdown-toggle"
                data-bs-toggle="dropdown"
                style={{
                  backgroundColor: "#ffc107",
                  borderRadius: "10px",
                  fontWeight: "600"
                }}
              >
                <FaUserCircle className="ms-2" />
                {this.state.user.name}
              </button>

              <ul className="dropdown-menu dropdown-menu-end text-end shadow border-0"
                  style={{ fontFamily: "Vazirmatn", minWidth: "220px" }}>

                <li>
                  <a className="dropdown-item py-2" href="/user">
                    پروفایل
                  </a>
                </li>

                <li>
                  <a className="dropdown-item py-2" href="/orders">
                    سفارشات
                  </a>
                </li>

                {this.state.isAdmin && (
                  <>
                    <li><hr className="dropdown-divider" /></li>

                    <li><a className="dropdown-item py-2" href="/categoryList">لیست گروه کالاها</a></li>
                    <li><a className="dropdown-item py-2" href="/productList">لیست کالاها</a></li>
                    <li><a className="dropdown-item py-2" href="/homeAdmin">لیست کالاها همراه عکس</a></li>

                    <li><hr className="dropdown-divider" /></li>

                    <li><a className="dropdown-item py-2" href="/visitList">بازدیدها</a></li>

                    <li><hr className="dropdown-divider" /></li>

                    <li><a className="dropdown-item py-2" href="/reportProduct">گزارش فروش بر اساس کالاها</a></li>
                    <li><a className="dropdown-item py-2" href="/reportProvince">گزارش فروش بر اساس استان ها</a></li>

                    <li><hr className="dropdown-divider" /></li>

                    <li><a className="dropdown-item py-2" href="/commentProductList">نظرات</a></li>
                    <li><a className="dropdown-item py-2" href="/commentList">پیام ها</a></li>
                    <li><a className="dropdown-item py-2" href="/log">خطا ها</a></li>
                  </>
                )}

                <li><hr className="dropdown-divider" /></li>

                <li className="px-2 pb-1">
                  <button
                    type="button"
                    className="btn btn-danger w-100"
                    onClick={this.logout}
                    style={{ fontFamily: "Vazirmatn" }}
                  >
                    خروج
                  </button>
                </li>

              </ul>
            </div>
          )}
        </div>
      </div>

    </div>
  </div>
</header>

{/* منوی اصلی */}
<nav
  className="navbar navbar-expand-lg p-0 shadow-sm"
  style={{
    backgroundColor: "#ffc107",
    fontFamily: "Vazirmatn",
    zIndex: 1020
  }}
>
  <div className="container">

    <button
      className="navbar-toggler my-2"
      type="button"
      onClick={this.toggleMenu}
      style={{ border: "1px solid #8a6900" }}
      aria-label="باز و بسته کردن منو"
    >
      <span className="navbar-toggler-icon"></span>
    </button>

    <div
      className={`collapse navbar-collapse ${this.state.isOpen ? "show" : ""}`}
    >
      <ul className="navbar-nav me-auto text-end">

        <li className="nav-item">
          <a className="nav-link custom-link px-3 py-3" href="/home">
            صفحه اصلی
          </a>
        </li>

        <li className="nav-item">
          <a className="nav-link custom-link px-3 py-3" href="/contactUs">
            تماس با ما
          </a>
        </li>

        <li className="nav-item">
          <a className="nav-link custom-link px-3 py-3" href="/aboutUs">
            درباره ما
          </a>
        </li>

      </ul>
    </div>

  </div>
</nav>

{/* خروجی صفحات */}
<Outlet />
<NotificationContainer />
    </>
    );
  }
}
