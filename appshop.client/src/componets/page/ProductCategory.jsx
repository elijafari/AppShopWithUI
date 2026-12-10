import React, { Component } from "react";
import { ProductItem } from "../page/ProductItem";
import "../../../node_modules/bootstrap/dist/css/bootstrap.min.css";

import { Loading } from "../tools/Loading";
import { FaSearch } from "react-icons/fa";
import api from "../tools/axiosConfig";
import { Helmet } from "react-helmet";
import { ProductTorop } from "./ProductTorop";
export class ProductCategory extends Component {
  constructor(props) {
    super(props);
    this.state = {
      data: [],
      categoryId:window.location.pathname.split("/").filter(Boolean).pop()?.split("?")[0],
      updateKey: 1,
      loading: false,
      totalCount: 0,
      fromPrice: "",
      toPrice: "",
      productName: "",
      showFilter: false,
    };
  }

  componentDidMount() {
    this.loadDate();
    this. loadCategory();
  }
  loadCategory() {
    api.post("category/GetById/",{id:this.state.categoryId})
      .then((response) => {
        this.setState({categoryName:response.data.data.name });
      })
      .catch((error) => {
        console.error("خطا در دریافت دسته‌بندی‌ها:", error);
      });
  }
  loadDate() {
    this.setState({
      loading: false,
    });
    var filter = {
      fromPrice: 0,
      toPrice: 0,
      productName: this.state.productName,
      categoryId: this.state.categoryId
    };
    api
      .post("/product/GetAll", { filter: filter, pageNumber: 1, sort: 0 })
      .then((response) => {
        this.setState({
          data: response.data.data.data,
          pageCount: response.data.data.pageCount,
          totalCount: response.data.data.totalCount,
          currentPage: 1,
          loading: true,
          updateKey: this.state.updateKey + 1,
        });
      });
  }
  shopItem(e, count) {
    let array = JSON.parse(localStorage.getItem("selectedItem"));
    if (array === null) array = [];
    var index = array.findIndex((x) => x.id === e.id);
    if (index > -1) {
      array[index].count = count;
    } else {
      array.push({ id: e.id, count: count, data: e });
    }
    this.setState({
      selectedData: array,
    });
    localStorage.setItem("selectedItem", JSON.stringify(array));
  }

  getNumber(text) {
    if (!text) return 0;
    return parseInt(text.replaceAll(",", ""));
  }
  toggleMenu = () => {
    this.setState({ isOpen: !this.state.isOpen });
  };
getStyleClass(index) {
    const length = this.state.data.length;
    const remain = length % 4;

    if (remain === 0 || index < length - remain)
        return "col-lg-3";
    switch (remain) {
        case 3: return "col-lg-4";
        case 2: return "col-lg-6";
        case 1: return "col-lg-12";
    }
}
  render() {

    return (
      <>
      
      <div
  className="shadow-sm rounded-3 p-3 mb-3 bg-white"
  style={{ fontFamily: "Vazirmatn" }}
>
  <div className="row align-items-center gy-3">

    {/* جستجو */}
    <div className="col-lg-5 col-md-12">

      <div
        className="input-group"
        style={{
          borderRadius: "30px",
          overflow: "hidden",
          boxShadow: "0 2px 8px rgba(0,0,0,.08)"
        }}
      >

        <input
          type="text"
          className="form-control border-0"
          placeholder="نام کالا را جستجو کنید..."
          value={this.state.productName}
          onChange={(e) =>
            this.setState({
              productName: e.target.value
            })
          }
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              this.setState({ categoryId: 0 }, () => {
                this.loadDate(1, 0);
              });
            }
          }}
        />

        <button
          className="btn btn-warning px-4"
          onClick={() => {
            this.setState({ categoryId: 0 }, () => {
              this.loadDate(1, 0);
            });
          }}
        >
          <FaSearch />
        </button>

      </div>
    </div>
  </div>

</div>
        {!this.state.loading ? (
          <Loading />
        ) : (
          <>
      <h5
  className="d-flex align-items-center gap-2 mb-4 fw-bold"
  style={{
    color: "#333",
    fontFamily: "Vazirmatn",
    fontSize: "17px"
  }}
>
  <span
    style={{
      width: "4px",
      height: "25px",
      background: "#ffc107",
      borderRadius: "5px"
    }}
  />
  <span>محصولات {this.state.categoryName}</span>
</h5>
            <div className="row" key={this.state.updateKey}>
              {this.state.data.map((x,index) => (
                <ProductItem
                  data={x}
                  key={x.id}
                  className={this.getStyleClass(index)}
                  shopItem={(e1, e2) => this.shopItem(e1, e2)}
                />
              ))}
            </div>
          </>
        )
        }
      </>
    );
  }
}
