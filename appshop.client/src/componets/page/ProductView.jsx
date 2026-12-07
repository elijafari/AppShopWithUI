
import React from "react";
import "../../../node_modules/bootstrap/dist/css/bootstrap.min.css";
import "react-notifications/lib/notifications.css";
import "../../../node_modules/bootstrap-icons/font/bootstrap-icons.min.css";
import api from "../tools/axiosConfig";
import { ButtonReturn } from "../tools/ButtonReturn";
import { toPersianDigits1 } from "../Utility";
import { ProductSeo } from "./ProductSeo";
import { RelatedProducts } from "./RelatedProducts";
import { CommentProduct } from "./CommentProduct";

export class ProductView extends React.Component {
    constructor(props) {
        super(props);

        this.state = {
            slug: window.location.pathname.split("/").filter(Boolean).pop()?.split("?")[0],
            id: 0,
            file: null,
            filePreviews: [],
            features: [],
            relatedProducts: [],
            updateKeyImage: 1,
            updateKey: 1,
            currentIndex: 0,
            isload: false,
            showImageModal: false,
            keywords: "خرید/لوازم الکتریکی/فروشگاه آنلاین/electroej/ الکتروایجی/الکترو ایجی",
        };
    }

    componentDidMount() {
        api.post("/product/GetBySlug", { slug: this.state.slug })
            .then((response) => {
                const result = response?.data?.data;

                // کالا پیدا نشده
                if (!result || result.id == null || Number(result.id) === 0) {
                    this.setState({
                        id: 0,
                        isload: true
                    });
                    return;
                }

                let features = [];

                try {
                    features = JSON.parse(result.feature || "[]");
                    if (!Array.isArray(features)) features = [];
                } catch {
                    features = [];
                }

                const images = (result.pathImags || [])
                    .filter(Boolean)
                    .map(x => import.meta.env.VITE_API_URL + x);

                this.setState({
                    ...result,
                    keywords: this.state.keywords + "/" +
                        (result.categoryName || "") + "/" +
                        (result.name || "").split(" ")[0] + "/" +
                        (result.name || ""),

                    persionPrice: (result.price ?? 0).toLocaleString("fa-IR"),

                    file: result.pathImg
                        ? import.meta.env.VITE_API_URL + result.pathImg
                        : null,

                    filePreviews: images.length > 0
                        ? images
                        : result.pathImg
                            ? [import.meta.env.VITE_API_URL + result.pathImg]
                            : [],

                    updateKey: this.state.updateKey + 1,
                    isload: true,
                    features: features
                });
            })
            .catch((error) => {
                console.error("GetBySlug Error:", error);

                this.setState({
                    id: 0,
                    isload: true
                });
            });
    }

    componentDidUpdate(prevProps, prevState) {
        if (prevState.showImageModal !== this.state.showImageModal) {
            document.body.style.overflow = this.state.showImageModal
                ? "hidden"
                : "auto";
        }
    }

    componentWillUnmount() {
        document.body.style.overflow = "auto";
    }

    shopItem() {
        let array = JSON.parse(localStorage.getItem("selectedItem")) || [];

        const index = array.findIndex(x => x.id === this.state.id);

        if (index > -1) {
            array[index].count += 1;
        } else {
            array.push({
                id: this.state.id,
                count: 1,
                data: this.state
            });
        }

        this.setState({
            selectedData: array
        });

        localStorage.setItem("selectedItem", JSON.stringify(array));
    }

    render() {

        // هنوز اطلاعات دریافت نشده
        if (!this.state.isload) {
            return null;
        }

        // کالا پیدا نشده
        if (!this.state.id || Number(this.state.id) === 0) {
            return (
                <div className="container text-center mt-5">
                    <h4 className="fw-bold text-warning mb-3">
                        صفحه مورد نظر یافت نشد
                    </h4>

                    <div className="d-flex justify-content-center gap-3 mt-4">
                        <button
                            className="btn btn-outline-primary"
                            onClick={() => window.location.href = "/"}
                            style={{ fontFamily: "Vazirmatn" }}
                        >
                            بازگشت به صفحه اصلی
                        </button>
                    </div>
                </div>
            );
        }

        return (
            <>
                <ProductSeo
                    name={this.state.name}
                    description={this.state.description}
                    price={this.state.price}
                    pathImg={this.state.pathImg}
                    slug={this.state.slug}
                />

                <div className="card pb-4">

                    <h1 className="card-header title-header">
                        {this.state.name}
                    </h1>

                    <div className="card-body">

                        <div className="row">

                            <div className="col-md-9">

                                <div className="row mb-3">
                                    <span className="fw-bold text-success fs-2">
                                        {this.state.persionPrice} <small>تومان</small>
                                    </span>
                                </div>

                                <div className="row mb-3">
                                    <b className="mb-2">توضیحات کالا :</b>

                                    <pre
                                        style={{
                                            fontFamily: "Vazirmatn",
                                            fontSize: "16px",
                                            whiteSpace: "pre-wrap",
                                            overflowWrap: "break-word",
                                            wordWrap: "break-word"
                                        }}
                                    >
                                        {toPersianDigits1(this.state.description)}
                                    </pre>
                                </div>

                                {this.state.features.length > 0 && (
                                    <div className="row mb-3">

                                        <b className="mb-2">ویژگی های کالا :</b>

                                        <ul
                                            style={{
                                                marginRight: "20px",
                                                fontFamily: "Vazirmatn",
                                                fontSize: "16px"
                                            }}
                                        >
                                            {this.state.features.map((x, index) => (
                                                <li key={index}>
                                                    {toPersianDigits1(x.key)} :
                                                    {toPersianDigits1(x.value)}
                                                </li>
                                            ))}
                                        </ul>

                                    </div>
                                )}

                                <div className="row mb-3">

                                    <b> </b>

                                    <pre
                                        style={{
                                            fontFamily: "Vazirmatn",
                                            fontSize: "16px",
                                            whiteSpace: "pre-wrap",
                                            overflowWrap: "break-word",
                                            wordWrap: "break-word"
                                        }}
                                    >
                                        {toPersianDigits1(
                                            this.state.description2?.replace("null", "")
                                        )}
                                    </pre>

                                </div>

                            </div>

                            <div className="col-md-3 d-flex flex-column align-items-center p-3">

                                {/* عکس */}

                                {this.state.filePreviews.length > 0 && (
                                    <img
                                        src={this.state.filePreviews[this.state.currentIndex]}
                                        className="img-fluid img-thumbnail shadow-lg rounded-3"
                                        style={{
                                            width: "100%",
                                            maxWidth: "350px",
                                            aspectRatio: "1/1",
                                            objectFit: "cover",
                                            border: "3px solid #eee",
                                            cursor: "pointer"
                                        }}
                                        alt={this.state.name}
                                        onClick={() => this.setState({
                                            showImageModal: true
                                        })}
                                    />
                                )}

                                {/* دکمه های تصاویر */}

                                {this.state.filePreviews.length > 1 && (
                                    <div className="d-flex align-items-center gap-3 mt-3">

                                        <button
                                            className="btn btn-light shadow-sm rounded-pill px-3"
                                            onClick={() =>
                                                this.setState(prev => ({
                                                    currentIndex:
                                                        prev.currentIndex > 0
                                                            ? prev.currentIndex - 1
                                                            : prev.filePreviews.length - 1
                                                }))
                                            }
                                        >
                                            <i className="bi bi-chevron-right me-1"></i>
                                        </button>

                                        <span className="badge bg-secondary px-3 py-2">
                                            {this.state.currentIndex + 1}
                                            {" "}از{" "}
                                            {this.state.filePreviews.length}
                                        </span>

                                        <button
                                            className="btn btn-light shadow-sm rounded-pill px-3"
                                            onClick={() =>
                                                this.setState(prev => ({
                                                    currentIndex:
                                                        prev.currentIndex < prev.filePreviews.length - 1
                                                            ? prev.currentIndex + 1
                                                            : 0
                                                }))
                                            }
                                        >
                                            <i className="bi bi-chevron-left ms-1"></i>
                                        </button>

                                    </div>
                                )}

                            </div>

                        </div>

                        {this.state.isActive ? (
                            <button
                                onClick={() => this.shopItem()}
                                className="btn btn-success"
                                style={{ fontFamily: "Vazirmatn" }}
                            >
                                افزودن به سبد خرید
                            </button>
                        ) : (
                            <span className="text-danger">ناموجود</span>
                        )}

                        <ButtonReturn />

                    </div>
                </div>

                <RelatedProducts
                    products={this.state.relatedProducts || []}
                />

                <CommentProduct
                    comments={this.state.comments || []}
                    productId={this.state.id}
                />

                <div className="mt-3">
                    {this.state.keywords?.split("/").map((kw, i) => (
                        <h2 key={i} className="keyword-tag">
                            {kw.trim()}
                        </h2>
                    ))}
                </div>

                {/* نمایش بزرگ تصویر */}

                {this.state.showImageModal &&
                    this.state.filePreviews.length > 0 && (

                        <div
                            onClick={() => this.setState({
                                showImageModal: false
                            })}
                            style={{
                                position: "fixed",
                                top: 0,
                                left: 0,
                                width: "100vw",
                                height: "100vh",
                                background: "rgba(0,0,0,.95)",
                                zIndex: 9999,
                                display: "flex",
                                justifyContent: "center",
                                alignItems: "center",
                                padding: "15px"
                            }}
                        >

                            <button
                                className="btn btn-light position-absolute"
                                style={{
                                    top: "15px",
                                    right: "15px",
                                    zIndex: 10000
                                }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    this.setState({
                                        showImageModal: false
                                    });
                                }}
                            >
                                ✕
                            </button>

                            {/* تصویر قبلی */}

                            {this.state.filePreviews.length > 1 && (
                                <button
                                    className="btn btn-light position-absolute"
                                    style={{
                                        left: "10px",
                                        top: "50%",
                                        transform: "translateY(-50%)",
                                        zIndex: 10000
                                    }}
                                    onClick={(e) => {
                                        e.stopPropagation();

                                        this.setState(prev => ({
                                            currentIndex:
                                                prev.currentIndex > 0
                                                    ? prev.currentIndex - 1
                                                    : prev.filePreviews.length - 1
                                        }));
                                    }}
                                >
                                    <i className="bi bi-chevron-right fs-4"></i>
                                </button>
                            )}

                            <img
                                src={this.state.filePreviews[this.state.currentIndex]}
                                alt={this.state.name}
                                onClick={(e) => e.stopPropagation()}
                                style={{
                                    maxWidth: "100%",
                                    maxHeight: "90vh",
                                    objectFit: "contain",
                                    borderRadius: "10px"
                                }}
                            />

                            {/* تصویر بعدی */}

                            {this.state.filePreviews.length > 1 && (
                                <button
                                    className="btn btn-light position-absolute"
                                    style={{
                                        right: "10px",
                                        top: "50%",
                                        transform: "translateY(-50%)",
                                        zIndex: 10000
                                    }}
                                    onClick={(e) => {
                                        e.stopPropagation();

                                        this.setState(prev => ({
                                            currentIndex:
                                                prev.currentIndex < prev.filePreviews.length - 1
                                                    ? prev.currentIndex + 1
                                                    : 0
                                        }));
                                    }}
                                >
                                    <i className="bi bi-chevron-left fs-4"></i>
                                </button>
                            )}

                        </div>
                    )}

            </>
        );
    }
}
