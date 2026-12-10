
import React, { Component } from "react";
import "../../../node_modules/bootstrap/dist/css/bootstrap.min.css";
// import "../style/home.css";

import { ProductItem } from "../page/ProductItem";
import { Loading } from "../tools/Loading";
import { HomeSlider } from '../tools/HomeSlider'
import {
  FaSearch, FaShoppingCart, FaUser, FaBars, FaHome,
  FaLightbulb, FaPlug, FaTools, FaIndustry, FaEllipsisH,
  FaTruck, FaShieldAlt, FaHeadset, FaUndo, FaArrowLeft
} from "react-icons/fa";

import api from "../tools/axiosConfig";
import { Helmet } from "react-helmet";
import { ProductTorop } from "./ProductTorop";

export class Home1 extends Component {
  constructor(props) {
    super(props);

    this.state = {
      data: [],
      cat: [],
      loading: false,
      pageCount: 0,
      currentPage: 1,
      totalCount: 0,
      productName: "",
      categoryId: 0,
      selectedData: [],
      isOpen: false,
      updateKey: 1
    };
  }

  componentDidMount() {
    this.loadCategory();
    this.loadDate(1, 0);
  }
loadDateSlider(categoryId) {
    window.open(`/ProductCategory/${categoryId}`, "_blank");
}
  loadDate(pageNumber, categoryId = this.state.categoryId) {
    this.setState({ loading: false });

    const filter = {
      fromPrice: 0,
      toPrice: 0,
      productName: this.state.productName,
      categoryId: categoryId || 0
    };

    api.post("/product/GetAll", {
      filter,
      pageNumber,
      sort: 0
    })
      .then((response) => {
        const result = response.data.data;

        this.setState({
          data: result.data || [],
          pageCount: result.pageCount || 0,
          totalCount: result.totalCount || 0,
          currentPage: pageNumber,
          categoryId: categoryId || 0,
          loading: true,
          updateKey: this.state.updateKey + 1
        });
      })
      .catch((error) => {
        console.error("خطا در دریافت محصولات:", error);
        this.setState({
          data: [],
          loading: true
        });
      });
  }

  loadCategory() {
    api.get("category/GetAllForSearch")
      .then((response) => {
        const cat = (response.data.data || []).map((item) => ({
          title: item.name,
          value: item.id
        }));

        this.setState({ cat });
      })
      .catch((error) => {
        console.error("خطا در دریافت دسته‌بندی‌ها:", error);
      });
  }

  shopItem(e, count) {
    let array = JSON.parse(localStorage.getItem("selectedItem")) || [];

    const index = array.findIndex((x) => x.id === e.id);

    if (index > -1) {
      array[index].count = count;
    } else {
      array.push({
        id: e.id,
        count: count,
        data: e
      });
    }

    this.setState({ selectedData: array });

    localStorage.setItem("selectedItem", JSON.stringify(array));
  }

 getStyleClass(index) {
    const length = this.state.data.length;
    const remain = length % 4;

    if (remain === 0 || index < length - remain)
        return "col-lg-3";
debugger
    switch (remain) {
        case 3: return "col-lg-4";
        case 2: return "col-lg-6";
        case 1: return "col-lg-12";
    }
}

  getCategoryIcon(index) {
    const icons = [
      <FaLightbulb />,
      <FaPlug />,
      <FaTools />,
      <FaHome />,
      <FaIndustry />,
      <FaEllipsisH />
    ];

    return icons[index % icons.length];
  }

  getCartCount() {
    const items = JSON.parse(localStorage.getItem("selectedItem")) || [];

    return items.reduce((sum, item) => sum + (Number(item.count) || 0), 0);
  }

  searchProducts = () => {
    this.loadDate(1, 0);
  };

  render() {
    const {
      currentPage,
      pageCount,
      data,
      cat,
      loading,
      categoryId
    } = this.state;

    const baseUrl = import.meta.env.VITE_API_URL + "/products";

    const canonicalUrl =
      currentPage > 1 ? `${baseUrl}?page=${currentPage}` : baseUrl;

    const prevUrl =
      currentPage > 1 ? `${baseUrl}?page=${currentPage - 1}` : null;

    const nextUrl =
      currentPage < pageCount ? `${baseUrl}?page=${currentPage + 1}` : null;

    return (
      <div className="home-page" dir="rtl">

        <Helmet>
          <title>
            {currentPage > 1
              ? `محصولات صفحه ${currentPage} | ElectroEJ`
              : "ElectroEJ | فروشگاه اینترنتی لوازم برق و روشنایی"}
          </title>

          <meta
            name="description"
            content="خرید آنلاین انواع لوازم برقی، تجهیزات روشنایی، ریسه LED و ابزار با قیمت مناسب و ارسال سریع."
          />

          <meta
            name="keywords"
            content="فروشگاه لوازم الکتریکی, ریسه LED, روشنایی, ابزار برق, خرید لوازم برق"
          />

          <link rel="canonical" href={canonicalUrl} />

          {prevUrl && <link rel="prev" href={prevUrl} />}
          {nextUrl && <link rel="next" href={nextUrl} />}
        </Helmet>

        {/* HEADER */}
        <header className="ej-header">

          <div className="ej-search">
            <input
              type="text"
              placeholder="نام محصول، کد کالا یا دسته‌بندی را جستجو کنید..."
              value={this.state.productName}
              onChange={(e) =>
                this.setState({ productName: e.target.value })
              }
              onKeyDown={(e) => {
                if (e.key === "Enter") this.searchProducts();
              }}
            />

            <button onClick={this.searchProducts}>
              <FaSearch />
            </button>
          </div>
        </header>

        <HomeSlider
          onShowProducts={(categoryId) => this.loadDateSlider(categoryId)}
        />
   <div className="col-12">
  <div
    className="d-flex flex-nowrap align-items-center gap-2 py-3"
    style={{
      overflowX: "auto",
      overflowY: "hidden",
      whiteSpace: "nowrap",
      scrollbarWidth: "none",
      direction: "rtl"
    }}
  >
    {this.state.cat.map((x) => {
      const isActive = this.state.categoryId === x.value;

      return (
        <button
          key={x.value}
          onClick={() => {
            this.setState(
              { categoryId: x.value },
              () => this.loadDate(1, x.value)
            );
          }}
          style={{
            flex: "0 0 auto",
            padding: "10px 24px",
            borderRadius: "30px",
            border: isActive
              ? "1px solid #ffc107"
              : "1px solid #e5e5e5",
            background: isActive
              ? "linear-gradient(135deg, #ffdc69, #ffc107)"
              : "#fff",
            color: isActive ? "#292929" : "#555",
            fontFamily: "Vazirmatn",
            fontSize: "13px",
            fontWeight: "600",
            cursor: "pointer",
            boxShadow: isActive
              ? "0 4px 12px rgba(255,193,7,0.22)"
              : "0 2px 6px rgba(0,0,0,0.03)",
            transition: "all 0.2s ease"
          }}
        >
          {x.title}
        </button>
      );
    })}
  </div>
</div>




        {/* PRODUCTS */}
        {!loading ? (
          <Loading />
        ) : (
          <>
            <div className="ej-products-section" id="products">

              <div className="ej-section-heading">
                <h2>
                  <span>🔥</span>
                  {categoryId
                    ? "محصولات دسته‌بندی انتخاب‌شده"
                    : "محصولات فروشگاه"}
                </h2>

                <span className="ej-product-count">
                  {this.state.totalCount} محصول
                </span>
              </div>

              {data.length > 0 ? (
                <>
                  {/* حفظ کامپوننت فعلی محصولات */}
                  <div className="row ej-product-grid" key={this.state.updateKey}>
                    {data.map((item, index) => (
                      <ProductItem
                        data={item}
                        key={item.id}
                        className={this.getStyleClass(index)}
                        shopItem={(e1, e2) => this.shopItem(e1, e2)}
                      />
                    ))}
                  </div>

                  {/* حفظ کامپوننت مربوط به ترب */}
                  <div className="ej-torop-products">
                    {data.map((item) => (
                      <ProductTorop data={item} key={item.id} />
                    ))}
                  </div>
                </>
              ) : (
                <div className="ej-empty">
                  <FaSearch />
                  <h4>محصولی پیدا نشد!</h4>
                  <p>عبارت جستجو یا دسته‌بندی را تغییر دهید.</p>
                  <button onClick={() => {
                    this.setState({
                      productName: "",
                      categoryId: 0
                    }, () => this.loadDate(1, 0));
                  }}>
                    نمایش همه محصولات
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    );
  }
}
