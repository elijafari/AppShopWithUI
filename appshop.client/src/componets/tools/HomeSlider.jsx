
import React, { Component } from "react";
import { FaArrowLeft, FaChevronRight, FaChevronLeft } from "react-icons/fa";

export class HomeSlider extends Component {
    constructor(props) {
        super(props);

        this.state = {
            currentIndex: 0
        };

        this.timer = null;

        this.slides = [
            {
                label: "گرمای مطبوع، در هر فضا",
                title: "انواع بخاری برقی",
                subtitle: "گرمایش سریع و مطبوع",
                description: "انواع بخاری برقی کم‌مصرف، مناسب منزل و محل کار",
                buttonText: "مشاهده محصولات",
                image: "/uploads/slider/bokhari.jpg",
                categoryId: 1005
            }, {
                label: "نورپردازی خاص، حال و هوای بهتر",
                title: "ریسه‌های LED",
                subtitle: "با تنوع رنگی بالا",
                description: "مناسب دکوراسیون، جشن و نورپردازی",
                buttonText: "مشاهده محصولات",
                image: "/uploads/slider/led.jpg",
                categoryId: 3
            },
            {
                label: "ابزارهای کاربردی و تخصصی برق",
                title: "ابزارآلات برق",
                subtitle: "تجهیزات حرفه‌ای برای هر پروژه",
                description: "انواع ابزار دستی و برقی، سیم‌چین، پرس کابل، هویه، مولتی‌متر و تجهیزات فنی برق",
                buttonText: "مشاهده ابزارها",
                image: "/uploads/slider/tools.jpg",
                categoryId: 4
            },
            {
                "label": "لوازم ساختمانی",
                "title": "محافظ برق و چندراهی",
                "subtitle": "ایمنی و کیفیت در اتصال برق",
                "description": "انواع محافظ برق، چندراهی، پریز، دوشاخه و تبدیل‌های برقی با کیفیت مناسب",
                "buttonText": "مشاهده محصولات",
                "image": "/uploads/slider/power.jpg",
                "categoryId": 1
            },
            // {
            //     "label": "تجهیزات تخصصی برق و الکترونیک",
            //     "title": "تجهیزات و ملزومات برق",
            //     "subtitle": "کیفیت، ایمنی و عملکرد مطمئن",
            //     "description": "انواع تجهیزات تست و اندازه‌گیری، مبدل برق، کلید و پریز، فیوز، محافظ برق و اتصالات صنعتی",
            //     "buttonText": "مشاهده محصولات",
            //     "image": "/uploads/slider/electrical-equipment.jpg",
            //     "categoryId": 3
            // }
        ];
    }

    componentDidMount() {
        this.startTimer();
    }

    componentWillUnmount() {
        this.stopTimer();
    }

    startTimer = () => {
        this.stopTimer();

        this.timer = setInterval(() => {
            this.nextSlide();
        }, 3000);
    };

    stopTimer = () => {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    };

    nextSlide = () => {
        this.setState(
            prev => ({
                currentIndex: (prev.currentIndex + 1) % this.slides.length
            }),
            this.startTimer
        );
    };

    prevSlide = () => {
        this.setState(
            prev => ({
                currentIndex:
                    (prev.currentIndex - 1 + this.slides.length) % this.slides.length
            }),
            this.startTimer
        );
    };

    goToSlide = index => {
        this.setState({ currentIndex: index }, this.startTimer);
    };

    render() {
        const slide = this.slides[this.state.currentIndex];

        return (
            <section
                className="home-slider"
                onMouseEnter={this.stopTimer}
                onMouseLeave={this.startTimer}
            >
                <div
                    className="home-slider-background"
                    style={{ backgroundImage: `url("${slide.image}")` }}
                />

                <div className="home-slider-overlay" />

                <div className="home-slider-content">
                    <span className="home-slider-label">{slide.label}</span>

                    <h1>
                        {slide.title}
                        <br />
                        <span>{slide.subtitle}</span>
                    </h1>

                    <p>{slide.description}</p>

                    <button
                        className="home-slider-button"
                        onClick={() =>
                            this.props.onShowProducts &&
                            this.props.onShowProducts(slide.categoryId)
                        }
                    >
                        {slide.buttonText}
                        <FaArrowLeft />
                    </button>
                </div>

                <button
                    type="button"
                    className="home-slider-arrow home-slider-prev"
                    onClick={this.prevSlide}
                    aria-label="اسلاید قبلی"
                >
                    <FaChevronRight />
                </button>

                <button
                    type="button"
                    className="home-slider-arrow home-slider-next"
                    onClick={this.nextSlide}
                    aria-label="اسلاید بعدی"
                >
                    <FaChevronLeft />
                </button>

                <div className="home-slider-dots">
                    {this.slides.map((item, index) => (
                        <button
                            key={index}
                            type="button"
                            className={`home-slider-dot ${index === this.state.currentIndex ? "active" : ""
                                }`}
                            onClick={() => this.goToSlide(index)}
                            aria-label={`رفتن به اسلاید ${index + 1}`}
                        />
                    ))}
                </div>

                <div className="home-slider-counter">
                    {String(this.state.currentIndex + 1).padStart(2, "0")}
                    <span> / </span>
                    {String(this.slides.length).padStart(2, "0")}
                </div>
            </section>
        );
    }
}