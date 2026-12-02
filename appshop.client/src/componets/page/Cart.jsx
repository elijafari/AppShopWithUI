import api from "../tools/axiosConfig";
import { Component } from "react";
import { TextBox } from "../tools/TextBox";
import { DropdownApp } from "../tools/DropdownApp";
import { ButtonReturn } from "../tools/ButtonReturn";
import { ButtonWaith } from "../tools/ButtonWaith";
import Modal from "react-bootstrap/Modal";
import { ErrorHanding, toPersianDigits } from "../Utility";
import { CartEmpty } from "../tools/CartEmpty";
import { Address } from "./Address";
import { SentDataToZarinpal } from "../tools/Zarinpal";
import {
  NotificationContainer,
  NotificationManager,
} from "react-notifications";
import "react-notifications/lib/notifications.css";
import "../../../node_modules/bootstrap/dist/css/bootstrap.min.css";

export class Cart extends Component {
  constructor(props) {
    super(props);
    this.state = {
      // step: JSON.parse(localStorage.getItem("selectedItem")),
      data: [],
      updateKey: 1,
      updateKeyCity: 1,
      updateKeySendType: 1,
      days: [],
      cityAll: [],
      province: [],
      city: [],
      sendTypies: [{ title: "مراجعه حضوری به فروشگاه", value: 4 },
      { title: "تیپاکس", value: 1 },
      { title: "باربری", value: 2 },
      { title: "پیک", value: 3 }],
      trackingCode: 10001,
      show: false,
      // gildPrice: 0,
      // finalPrice: 0,
      loading: false,
      address: [],
    };

    this.header = [
      "ردیف",
      "نام محصول",
      "قیمت واحد تومان",
      "تعداد",
      "قیمت کل  تومان",
      "",
      "",
    ];
  }
  componentDidMount() {
    let data = JSON.parse(localStorage.getItem("selectedItem"));
    this.setState({ step: data == null || data.length == 0 ? 0 : 1 });
    this.getCity();
    this.getDay();
    this.refreshTable(data);
  }
  onChangeProvice(e) {
    var city = this.state.cityAll.filter(x => x.parentId == e.value);
    var array = [];
    city.forEach((element) => {
      array.push({ title: element.name, value: element.id });
    });
    this.setState(
      {
        city: array,
        updateKeyCity: this.state.updateKeyCity + 1,
      }
    )
  }
  getCity() {
    api.get("/City/GetAll").then((response) => {
      var cityAll = response.data.data;
      var array = [];
      cityAll.filter(x => x.parentId == null).forEach((element) => {
        array.push({ title: element.name, value: element.id });
      });
      this.setState({
        cityAll
        , province: array,
      });
    });
  }
  getDay() {
    api.get("/OrderBuy/GetDays/").then((response) => {
      var array = [];
      response.data.data.forEach((element) => {
        array.push({ title: element.title, value: element.key });
      });
      this.setState({
        days: array
      });
    });
  }
  add(i) {
    let data = this.state.data;
    data[i].count = data[i].count + 1;
    this.refreshTable(data);
  }
  remove(i) {
    let data = this.state.data;
    data[i].count = data[i].count - 1;
    if (data[i].count === 0) data.splice(i, 1);
    this.refreshTable(data);
  }
  refreshTable(data) {

    var ids = data.map(x => x.id);
    if (ids.length > 0) {
      api.post("/product/GetByIds", { ids: ids }).then((response) => {
        var products = response.data.data;
        for (let index = 0; index < products.length; index++) {
          if (data.filter(x => x.id == products[index].id)[0].data.price != products[index].price) {
            this.setState({ changePrice: true })
            data.filter(x => x.id == products[index].id)[0].data.price = products[index].price;
          }
        }
        this.setState({
          data: data,
          step: data != null && data.length > 0 ? 1 : 0,
          updateKey: this.state.updateKey + 1,
        });
        localStorage.setItem("selectedItem", JSON.stringify(data));
      })
    }
  }
  onView(e) {
    window.location.href = "/productView/" + e.id;
  }
  validtionData() {
    if (this.state.data == null) {
      NotificationManager.error("ایتمی برای ثبت سفارش وجود ندارد", "خطا");
      return;
    }

    if (this.state.data.length == 0) {
      NotificationManager.error("ایتمی برای ثبت سفارش وجود ندارد", "خطا");
      return;
    }

    // if (this.state.dateDelivery == null) {
    //   NotificationManager.error("تاریخ تحویل سفارش انتخاب نشده است", "خطا");
    //   return;
    // }
    if (this.state.sendType == null) {
      NotificationManager.error("نوع ارسال انتخاب نشده است", "خطا");
      return;
    }
    else if (this.state.sendType != 4) {
      if (this.state.provinceId == null) {
        NotificationManager.error("استان انتخاب نشده است", "خطا");
        return;
      }
      if (this.state.cityId == null) {
        NotificationManager.error("شهر انتخاب نشده است", "خطا");
        return;
      }

      if (this.state.postalCode == null) {
        this.state.postalCode = "";
        // NotificationManager.error("کدپستی وارد نشده است", "خطا");
        // return;
      }

      if (this.state.addressStr == null) {
        NotificationManager.error("آدرس وارد نشده است", "خطا");
        return;
      }
    }
    return true;
  }
  AddData() {
    if (this.validtionData()) {
      var data = {
        items: [],
      //  dateDelivery: this.state.dateDelivery,
        sendType: this.state.sendType
      };
      this.state.data.map((x, i) =>
        data.items.push({
          productId: x.data.id,
          price: x.data.price,
          count: x.count
        }))
      var url = "/orderBuy/addHoz";
      if (this.state.sendType != 4) {
        url = "/orderBuy/add";
        data.address = {
          addressStr: this.state.addressStr,
          postalCode: this.state.postalCode,
          cityId: this.state.cityId
        };
      }

      this.setState({ loading: true });
      api.post(url, data)
        .then((res) => {
          if (res.status === 200) {
            window.location.href = "/successOrderOnline/" + res.data.data.title + "/" + res.data.data.key;
            localStorage.removeItem("selectedItem");
          } else {
            this.setState({ loading: false });
            ErrorHanding(NotificationManager, res.data.message);
          }
        })
        .catch((error) => {
          ErrorHanding(NotificationManager, error);
          this.setState({ loading: false });
        });
    }

  }
  showModal() {
    api.get("/Address/GetByUserId").then((response) => {
      this.setState({ address: response.data.data, show: true });
    })
      .catch((error) => {
        ErrorHanding(NotificationManager, error);
        this.setState({ loading: false });
      });
  }
  closeModal() {
    this.setState({ show: false });
  }
  selectAddress(e) {
    var city = this.state.cityAll.filter(x => x.parentId == e.provinceId);
    var array = [];
    city.forEach((element) => {
      array.push({ title: element.name, value: element.id });
    });
    this.setState(
      {
        ...e,
        city: array,
        updateKeyCity: this.state.updateKeyCity + 1,
        show: false
      });
  }
  render() {
    return (
      <div>
        {this.state.step == 0 && (
          <CartEmpty />
        )}
        {this.state.step == 1 && (
          <>
            {this.state.changePrice == true && (
              <div className="alert alert-warning py-3 px-3 d-flex align-items-start mt-2" role="alert" >
                <div className="flex-grow-1 text-end">
                  <strong>قیمت کالاها تغییر کرده است</strong>
                </div>
              </div>
            )}
            <div className="card mb-1">
              <p className="card-header">سبد خرید</p>
              <div className="table-responsive">
                <table className="table table-striped">
                  <thead>
                    <tr>
                      {this.header.map((x, i) => (
                        <th scope="col" key={i}>{x}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody key={this.state.updateKey}>
                    {this.state.data.map((x, i) => (
                      <tr key={i}>
                        <th data-label={this.header[0] + ':'} scope="row">{i + 1}</th>
                        <td data-label={this.header[1] + ':'}>{x.data.name}</td>
                        <td data-label={this.header[2] + ':'}>{x.data.price.toLocaleString("fa-IR")}</td>
                        <td data-label={this.header[3] + ':'}>{toPersianDigits(x.count)}</td>
                        <td data-label={this.header[4] + ':'}>{(x.count * x.data.price).toLocaleString("fa-IR")}</td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-success btn-sm marginApp"
                            onClick={() => this.add(i)}
                          >
                            +
                          </button>
                          {x.count > 0 && (
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => this.remove(i)}
                            >
                              -
                            </button>
                          )}
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-warning btn-sm"
                            onClick={() => this.onView(x)}
                            style={{ fontFamily: 'Vazirmatn' }}
                          >
                            اطلاعات بیشتر
                          </button>
                        </td>
                      </tr>
                    ))}

                    <tr>
                      <td colSpan={3}>جمع</td>
                      <td className="fw-bold text-success">{this.state.data.reduce((acc, x) => acc + x.count, 0)}</td>
                      <td className="fw-bold text-success">{this.state.data.reduce((acc, x) => acc + (x.count * x.data.price), 0).toLocaleString("fa-IR") + " تومان"}</td>
                      <td colSpan={2}></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
            <div className="card mb-1">
              <p className="card-header">انتخاب نوع ارسال</p>
              <div className="row g-3 p-3">
                {/* <DropdownApp
                  title="تاریخ دریافت سفارش"
                  className="col-md-4 col-sm-12"
                  context={this}
                  name="dateDelivery"
                  data={this.state.days}
                /> */}
                <DropdownApp
                  title="نوع ارسال"
                  className="col-md-3 col-sm-12"
                  context={this}
                  name="sendType"
                  updateKey={this.state.updateKeySendType}
                  data={this.state.sendTypies}
                />
              </div>
            </div>
            {this.state.sendType != null && this.state.sendType != 4 && (
              <div className="card mb-1">
                <p className="card-header">ثبت آدرس</p>
                <div className="g-3 p-3">
                  <div className="alert alert-secondary py-3 px-3 d-flex align-items-start mt-2" role="alert" >
                    <div className="flex-grow-1 text-end">
                      <strong>زمان تحویل</strong>
                      <div>سفارش های تهران همان روز سفارش و سایر شهرها تا 3 روز کاری تحویل داده می شود.</div>
                    </div>
                  </div>
                    <div className="alert alert-secondary py-3 px-3 d-flex align-items-start mt-2" role="alert" >
                    <div className="flex-grow-1 text-end">
                      <strong>هزینه ارسال</strong>
                      <div>بر اساس روش انتخابی (تیپاکس، باربری یا پیک) محاسبه می شود و بر عهده مشتری است.</div>
                    </div>
                  </div>
                  <div className="row">
                    <button className="col-md-3 col-sm-12 btn btn-success"
                      style={{ fontFamily: 'Vazirmatn', height:'37px' ,marginTop:'39px'}}
                      onClick={() => this.showModal()}>تاریخچه آدرس</button>

                    <DropdownApp
                      context={this}
                      name="provinceId"
                      title="استان"
                      className="col-md-3 col-sm-12"
                      data={this.state.province}
                      onChange={(e) => this.onChangeProvice(e)}
                    />
                    <DropdownApp
                      context={this}
                      name="cityId"
                      title="شهر"
                      className="col-md-3 col-sm-12"
                      data={this.state.city}
                      updateKey={this.state.updateKeyCity}
                    />

                    <TextBox
                      context={this}
                      title="کد پستی"
                      name="postalCode"
                      type="number"
                      className="col-md-3 col-sm-12"
                    />
                    <TextBox
                      context={this}
                      title="آدرس"
                      name="addressStr"
                      className="col-md-12 col-sm-12"
                      readOnly={false}
                    />
                  </div>
                </div>
              </div>
            )}
            <div className="card mb-1">
              <div className="d-flex justify-content-start p-3">
                <ButtonWaith onClick={() => this.AddData()}
                  className="btn btn-success col-md-3 col-sm-12 "
                  loading={this.state.loading}
                  title="ثبت  و پرداخت سفارش" />
                <ButtonReturn />
              </div>
            </div>
            {/* <div className="card mb-1">
                <p className="card-header">مبلغ نهایی</p>
                <div className="row g-3 p-3">
                  <div className="col-md-6 col-sm-12 " style={{ fontSize: "x-large", color: "rgb(238 143 62)", fontFamily: 'Vazirmatn' }}>
                   <label className="form-label mt-2">مبلغ مالیات بر ارزش افزوده :</label>
                    <label style={{ fontFamily: 'Vazirmatn' }}>{this.state.gildPrice}</label>
                  </div>

                  <div className="col-md-6 col-sm-12 " style={{ fontSize: "x-large", color: "#008800", fontFamily: 'Vazirmatn' }}>
                    <label className="form-label mt-2">مبلغ نهایی :</label>
                    <label className="btn-success">{this.state.finalPrice}</label>
                  </div>
                
                </div>
              </div> */}
            <Modal
              show={this.state.show}
              onHide={() => this.closeModal()}
              backdrop="static"
              keyboard={false}
              size="xl"
            >
              <Modal.Header closeButton>
                <Modal.Title className="fs-6">تاریخچه آدرس</Modal.Title>
              </Modal.Header>
              <Modal.Body>
                <Address
                  data={this.state.address}
                  showSelected={true}
                  selectAddress={(x) => this.selectAddress(x)}
                />
              </Modal.Body>
              <Modal.Footer />
            </Modal>


            <NotificationContainer />
          </>
        )}
      </div>
    )
  }
}
