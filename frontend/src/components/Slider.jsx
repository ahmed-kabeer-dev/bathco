import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "../styles/Slider.css";

const sliderImages = [
  "https://d5v2hc9emfffo.cloudfront.net/images/sliders/12826827/xyrupF4uVWwlUVGLRZFilJ3ATvavVowodndIqKAa.webp",
  "https://d5v2hc9emfffo.cloudfront.net/images/sliders/12826827/G5fBNqogX9XvDygQXDfGKUEq49caEoloWjzcxzYk.webp",
  "https://d5v2hc9emfffo.cloudfront.net/images/sliders/12826827/x1f4NgOXm6I68CYB9KV21z8IeD4C1mGlIV8kK1CQ.webp",
  "https://d5v2hc9emfffo.cloudfront.net/images/sliders/12826827/3HZiNvfbN9ZypNWdj29OrB0FizDfcs68E77CKGCt.webp",
  "https://d5v2hc9emfffo.cloudfront.net/images/sliders/12826827/6ZowDSxgGKPTPGYFWlk056AXKI02oyDvE4MXTFnz.webp"
];

const HeroSlider = () => {
  return (
    <div className="hero-slider">
      <Swiper
        modules={[Autoplay, Pagination]}
        slidesPerView={1}
        loop={true}
        autoplay={{ delay: 3000 }}
        pagination={{ clickable: true }}
        style={{ width: "100vw", height: "70vh" }}
      >
        {sliderImages.map((url, index) => (
          <SwiperSlide key={index}>
            <img
              src={url}
              alt={`slide-${index}`}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block"
              }}
            />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};

export default HeroSlider;
