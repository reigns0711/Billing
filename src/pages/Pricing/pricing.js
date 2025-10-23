/* eslint eqeqeq: "off" */
import React, { useState, useEffect } from "react";
import { Button, Col, Row } from "antd";
import {
  ArrowLeftOutlined,
  CheckOutlined,
  CrownOutlined,
  FireOutlined,
  DesktopOutlined,
  MobileOutlined,
  // CheckCircleOutlined,
} from "@ant-design/icons";
import PropTypes from "prop-types";
//components
// import SimpleReactValidator from "simple-react-validator";
import useMedia from "use-media-antd-query";
// import { useHistory } from "react-router";
import { MetaTags } from "react-meta-tags";
import "./index.css";
import { Link } from "react-router-dom";

const Pricing = (props) => {
  const media = useMedia();
  // const history = useHistory();
  //   const simpleValidator = useRef(new SimpleReactValidator());
  //   const [, forceUpdate] = useState();
  //State values for initial setup

  //api loader
  // const userResponse = localStorage.getItem("user");
  const [pricingTab, setPricingTab] = useState("1-Year Plans");

  const pricingList = [
    {
      label: "1-Year Plans",
      value: "1-Year plans",
    },
    {
      label: "3-Year Plans",
      value: "3-Year plans",
    },
  ];
  //window height/width
  function getWindowDimensions() {
    const { innerWidth: width, innerHeight: height } = window;
    return {
      width,
      height,
    };
  }

  const [windowDimensions, setWindowDimensions] = useState(
    getWindowDimensions()
  );

  useEffect(() => {
    function handleResize() {
      setWindowDimensions(getWindowDimensions());
    }

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);
  console.log(windowDimensions, "windowDimensions");

  //Plans array list
  const plans = [
    {
      name: "FREE",
      subText: "Perfect plan for small businesses",
      price: 0,
      originalPrice: 0,
      annually: 0,
      buttonText: "Subscribe to FREE Now",
      color: "bg-orange-500",
      features: [
        "Everything in FREE+",
        "Admin + 1 user",
        "1 Business Account",
        "Branding No Swipe logo on Bills",
        "14+ Invoice templates",
        "Collect online payments",
        "GSTR-1, 40+ Reports and Insights",
        "Variants",
        "Inventory Timeline",
      ],
    },
    {
      name: "BASIC",
      subText: "Precise plan for businesses with movement",
      price: 308,
      originalPrice: 417,
      annually: 3699,
      badge: "15K+ bought last month",
      buttonText: "Subscribe to BASIC Now",
      color: "bg-purple-500",
      features: [
        "Everything in PRO+",
        "Admin + 2 users",
        "E-way Bills (Unlimited on Web, Android and iOS)",
        "Multiple Price Lists",
        "User Activity",
        "Bulk Actions (Edits, Downloads, Convert and Merge)",
        "Inward/Return Delivery Challans",
      ],
    },
    {
      name: "PREMIUM",
      subText: "Powerful plan for growing businesses",
      price: 417,
      originalPrice: 583,
      annually: 4999,
      buttonText: "Subscribe to PREMIUM Now",
      color: "bg-green-600",
      features: [
        "Everything in JET+",
        "POS Billing",
        "Batch & Expiry",
        "Serial Number/IMEI Tracking",
        "Subscription/ Recurring Invoices",
        "Product Grouping Manufacturing Inventory",
        "Additional CESS",
        "Bank Reconciliation Beta",
      ],
    },
    {
      name: "BIZ",
      subText: "All flexibility & power for business success",
      price: null,
      contact: true,
      buttonText: "Contact us",
      color: "bg-gray-600",
      features: [
        "Everything in PRO+",
        "Add Custom Features",
        "Multiple Businesses or Branches",
        "Online Store e-commerce",
        "Multiple Users",
        "Custom Column Linking",
        "Imports / Export / SEZ / Multi Currency",
        "Multiple Warehouses",
        "GST Filings",
      ],
    },
  ];

  const threeYearPlans = [
    {
      name: "FREE",
      tagline: "Perfect plan for small businesses",
      price: 0,
      originalPrice: 0,
      annuallyTotal: 0,
      buttonText: "Subscribe to FREE Now",
      color: "bg-orange-500",
      bonus: "Get FREE for 3 months!",
      features: [
        "Everything in FREE+",
        "Admin + 1 user",
        "1 Business Account",
        "Branding No Swipe logo on Bills",
        "14+ Invoice templates",
        "Collect online payments",
        "GSTR-1, 40+ Reports and Insights",
        "Variants",
        "Inventory Timeline",
      ],
    },
    {
      name: "BASIC",
      tagline: "Precise plan for businesses with movement",
      price: 219,
      originalPrice: 417,
      annuallyTotal: 7899,
      buttonText: "Subscribe to BASIC Now",
      badge: "15K+ bought last month",
      color: "bg-purple-500",
      bonus: "Buy 2 years & Get 1 year FREE!",
      features: [
        "Everything in PRO+",
        "Admin + 2 users",
        "E-way Bills (Unlimited on Web, Android and iOS)",
        "Multiple Price Lists",
        "User Activity",
        "Bulk Actions (Edits, Downloads, Convert and Merge)",
        "Inward/Return Delivery Challans",
      ],
    },
    {
      name: "PREMIUM",
      tagline: "Powerful plan for growing businesses",
      price: 292,
      originalPrice: 583,
      annuallyTotal: 10499,
      buttonText: "Subscribe to PREMIUM Now",
      color: "bg-green-600",
      bonus: "Buy 2 years & Get 1 year FREE!",
      features: [
        "Everything in JET+",
        "POS Billing",
        "Batch & Expiry",
        "Serial Number/IMEI Tracking",
        "Subscription/ Recurring Invoices",
        "Product Grouping Manufacturing Inventory",
        "Additional CESS",
        "Bank Reconciliation Beta",
      ],
    },
    {
      name: "BIZ",
      tagline: "All flexibility & power for business success",
      contact: true,
      buttonText: "Contact us",
      color: "bg-gray-800",
      features: [
        "Everything in PRO+",
        "Add Custom Features",
        "Multiple Businesses or Branches",
        "Online Store e-commerce",
        "Multiple Users",
        "Custom Column Linking",
        "Imports / Export / SEZ / Multi Currency",
        "Multiple Warehouses",
        "GST Filings",
      ],
    },
  ];

  return (
    <React.Fragment>
      <div className="">
        <MetaTags>
          <title> {"Pricing Details"} | Mbook</title>
        </MetaTags>
      </div>
      <Row className="pricing-main">
        <Col
          md={24}
          sm={24}
          lg={24}
          xl={24}
          xxl={24}
          xs={24}
          className="p-5 bg-[#ffffff]"
        >
          <Row>
            <Col md={24} sm={24} lg={24} xl={24} xxl={24} xs={24}>
              <div
                className={
                  media == "sm" || media == "xs"
                    ? "flex justify-between font-poppins text-[black] pl-[20px] pr-[20px] mt-4"
                    : "flex justify-between font-poppins text-[black] pl-[20px] pr-[20px] mt-3 pb-2"
                }
              >
                <Link
                  to={"/dashboard"}
                  className={
                    "flex cursor-pointer rounded-md pt-1 pb-1 pr-4 pl-4 bg-[#f3f3f3] h-[45px]"
                  }
                  style={{
                    fontFamily: "Poppins",
                  }}
                >
                  <ArrowLeftOutlined className="font-semibold mr-1 font-label font-bold text-[18px]" />
                  <h1 className="font-semibold mt-2">Back to Home</h1>
                </Link>
                <div className={""}>
                  <h1
                    style={{
                      fontFamily: "Poppins",
                    }}
                    className={
                      media == "sm" || media == "xs"
                        ? "text-[24px] text-[black] ml-2 mb-3 font-semibold"
                        : "text-[30px] text-[black] ml-2 font-semibold"
                    }
                  >
                    {"Pricing Plans"}
                  </h1>
                  <p
                    style={{
                      fontFamily: "Poppins",
                    }}
                    className={
                      media == "sm" || media == "xs"
                        ? "text-[black] text-[16px] font-normal"
                        : "text-[black] text-[18px] font-normal"
                    }
                  >
                    Flexible plans for every business!
                  </p>
                </div>
                <div></div>
              </div>
            </Col>
            <Col
              md={24}
              sm={24}
              lg={24}
              xl={24}
              xxl={24}
              xs={24}
              className="mt-5 pr-5 pl-5 pt-2 pb-3"
              style={{
                border: "2px solid black",
                borderRadius: "12px",
              }}
            >
              <div
                className={
                  media == "sm" || media == "xs"
                    ? "flex justify-between font-poppins text-[black] mt-4"
                    : "flex justify-between font-poppins text-[black] mt-3 pb-2"
                }
              >
                <div
                  className={
                    "flex cursor-pointer rounded-md pt-1 pb-1 pr-4 pl-4 h-[45px]"
                  }
                  style={{
                    fontFamily: "Poppins",
                  }}
                  onClick={() => {
                    window.open("https://wa.me/919894998818");
                  }}
                >
                  <CrownOutlined className={"text-[red] text-[18px]"} />
                  <h1 className="ml-1 font-semibold mt-1 text-[18px]">
                    E-Invoicing Plan{" "}
                    <span>
                      <FireOutlined className="ml-1 text-[red] text-[18px]" />
                    </span>
                  </h1>
                </div>
                <div className={"flex"}>
                  <div
                    className={
                      "flex font-semibold p-2 mr-3 cursor-pointer auth-login-label text-[14px] w-[100%] hover:underline"
                    }
                  >
                    {
                      // otpLoader
                      //   ? "Loading..."
                      //   :
                      "Contact Us"
                    }
                  </div>
                  <Button
                    type="primary"
                    // disabled={
                    //   !userValue || otpButtonDisabled
                    //     ? true
                    //     : (userValue && getOtp) || isEmpty(error)
                    //     ? false
                    //     : false
                    // }
                    // disabled={otpButtonDisabled ? true : false}
                    className={
                      "flex auth-login-label text-[14px] p-4 w-[100%] hover:scale-105 transition-transform duration-300"
                    }
                  >
                    {/* <p className="mr-1">{<Spin /> : ""}</p>{" "} */}
                    {
                      // otpLoader
                      //   ? "Loading..."
                      //   :
                      "Subscribe Now"
                    }
                  </Button>
                </div>
              </div>
            </Col>
            <Col
              md={24}
              sm={24}
              lg={24}
              xl={24}
              xxl={24}
              xs={24}
              className="mt-8 pr-5 pl-5 pt-2 pb-3 flex justify-center"
            >
              <div
                style={{
                  borderRadius: "40px",
                }}
                className="border border-1 w-[40%] p-1 flex shadow-lg"
              >
                {pricingList.map((data, index) => {
                  return (
                    <div
                      key={index}
                      style={{
                        borderRadius: "40px",
                      }}
                      className={
                        data.label === pricingTab
                          ? "cursor-pointer p-2 font-semibold text-center bg-[white] shadow-lg w-[100%] text-[black] rounded-xl"
                          : "cursor-pointer p-2 font-semibold text-center w-[100%] text-[black]"
                      }
                      onClick={() => {
                        setPricingTab(data.label);
                      }}
                    >
                      <h1 className="font-label">{data.label}</h1>
                    </div>
                  );
                })}
              </div>
            </Col>
            {pricingTab === "3-Year Plans" ? (
              <Col
                md={24}
                sm={24}
                lg={24}
                xl={24}
                xxl={24}
                xs={24}
                className="mt-8 pr-2 pl-2 pt-2 pb-3 flex"
              >
                <div
                  style={{
                    fontFamily: "Poppins",
                  }}
                  className="grid grid-cols-1 md:grid-cols-2 xxl:grid-cols-4 xl:grid-cols-4 gap-6 p-4"
                >
                  {threeYearPlans.map((plan) => (
                    <div
                      key={plan.name}
                      className="relative bg-white border rounded-xl shadow hover:shadow-lg transition"
                    >
                      {/* Top Colored Border */}
                      <div className={`h-1.5 rounded-t-xl ${plan.color}`}></div>

                      <div className="p-6">
                        {/* Badge */}
                        {plan.badge && (
                          <div className="absolute -top-2 -right-1 bg-red-500 text-white text-xs px-2 py-1 rounded">
                            ❤️ {plan.badge}
                          </div>
                        )}

                        <h3 className="mt-2 text-xl text-black font-semibold text-center mb-1">
                          {plan.name}
                        </h3>
                        <p className="text-sm text-gray-400 text-center mb-2">
                          {plan.tagline}
                        </p>

                        {plan.price !== "" ? (
                          <div className="text-center mb-2">
                            {plan.annuallyTotal === 0 || plan.name === "BIZ" ? (
                              ""
                            ) : (
                              <div className="flex justify-center">
                                <p className="mt-2 line-through text-gray-400 text-sm">
                                  ₹{plan.originalPrice}
                                </p>
                                <p className="ml-2 mr-1 flex text-black text-3xl font-bold">
                                  ₹{plan.price}
                                </p>
                                <p className="mt-4 text-md text-gray-400 font-normal">
                                  /month
                                </p>
                              </div>
                            )}
                            {plan.name === "BIZ" ? (
                              ""
                            ) : (
                              <>
                                {" "}
                                <p className="text-[13px] text-gray-500 mb-1">
                                  Pay ₹
                                  {plan.annuallyTotal === 0
                                    ? 0 + " for 3 Months"
                                    : plan.annuallyTotal + " for 3 Years"}
                                </p>
                                <p className="text-green-600 text-[12px] font-semibold">
                                  {plan.bonus}
                                </p>
                              </>
                            )}
                          </div>
                        ) : (
                          <p className="text-center text-gray-500 text-sm mb-4">
                            Contact Sales for price estimate
                          </p>
                        )}
                        {plan.buttonText === "Subscribe to FREE Now" ? (
                          ""
                        ) : (
                          <button
                            className={`w-full py-2 text-white font-medium rounded mt-3 ${plan.color} hover:opacity-90`}
                          >
                            {plan.buttonText}
                          </button>
                        )}

                        <ul className="mt-5 space-y-2 text-sm">
                          {plan.features.map((feature, index) => (
                            <li key={index} className="flex items-start gap-2">
                              <CheckOutlined className="text-[black] mt-0.5" />
                              <p className="text-[black] text-start">
                                {feature}
                              </p>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              </Col>
            ) : (
              <Col
                md={24}
                sm={24}
                lg={24}
                xl={24}
                xxl={24}
                xs={24}
                className="mt-8 pr-2 pl-2 pt-2 pb-3 flex"
              >
                {" "}
                <div
                  style={{
                    fontFamily: "Poppins",
                  }}
                  className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 xxl:grid-cols-4 gap-6 p-4"
                >
                  {plans.map((plan) => (
                    <div
                      key={plan.name}
                      className="relative bg-white border rounded-xl shadow hover:shadow-lg transition"
                    >
                      <div className={`h-1.5 rounded-t-xl ${plan.color}`}></div>
                      <div className="p-6">
                        {plan.badge && (
                          <div className="absolute -top-2 -right-1 bg-red-500 text-white text-xs px-2 py-1 rounded">
                            ❤️ {plan.badge}
                          </div>
                        )}
                        <h3 className="mt-2 text-xl text-[black] font-semibold text-center mb-2">
                          {plan.name}
                        </h3>
                        <h3 className="text-sm text-gray-400 text-center mb-2">
                          {plan.subText}
                        </h3>

                        {plan.price !== "" ? (
                          <div className="text-center mb-2 mt-3">
                            {plan.annually === 0 || plan.name === "BIZ" ? (
                              ""
                            ) : (
                              <div className="flex justify-center">
                                <p className="mt-2 text-[black] line-through text-gray-400">
                                  ₹{plan.originalPrice}
                                </p>
                                <p className="ml-2 text-3xl text-[black] font-bold">
                                  ₹{plan.price}
                                  <span className="text-[black] text-base font-normal">
                                    /month
                                  </span>
                                </p>
                              </div>
                            )}
                            {plan.name === "BIZ" ? (
                              ""
                            ) : (
                              <p className="text-[13px] text-gray-500 mb-1">
                                Pay ₹{plan.annually} for{" "}
                                {plan.annually === 0 ? "3 Months" : "1 Years"}
                              </p>
                            )}
                          </div>
                        ) : (
                          <p className="text-center text-gray-500 text-sm mb-4">
                            Contact Sales for price estimate
                          </p>
                        )}

                        <div className="p-3">
                          {plan.buttonText === "Subscribe to FREE Now" ? (
                            ""
                          ) : (
                            <button
                              className={`w-full py-2 text-white font-medium rounded mt-3 ${plan.color} hover:opacity-90`}
                            >
                              {plan.buttonText}
                            </button>
                          )}
                        </div>

                        <ul className="ml-5 mr-5 mb-5 mt-5 space-y-2 text-sm">
                          {plan.features.map((feature, index) => (
                            <li key={index} className="flex items-start gap-2">
                              <CheckOutlined
                                size={16}
                                className="text-[black] mt-0.5"
                              />
                              <p className="text-[black] text-start">
                                {feature}
                              </p>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              </Col>
            )}
            <Col
              md={24}
              sm={24}
              lg={24}
              xl={24}
              xxl={24}
              xs={24}
              className="mb-6 pl-6 pr-6"
            >
              <div
                style={{
                  fontFamily: "Poppins",
                }}
                className="bg-gray-100 px-4 rounded-xl py-3 flex justify-between mx-auto mt-10"
              >
                {/* Left - FREE label */}
                <div>
                  <span className="border border-blue-600 text-blue-600 font-bold text-sm px-4 py-1 rounded-md">
                    FREE
                  </span>
                </div>

                {/* Right - Label */}
                <div className="text-sm font-semibold text-black">
                  FREE PLAN, UNLIMITED BILLS, FOREVER{" "}
                  <span className="text-red-500">❤️</span>
                </div>
              </div>
              <div
                style={{
                  fontFamily: "Poppins",
                }}
                className="text-center text-sm text-gray-600 mt-4 space-y-1"
              >
                {/* <p>*All prices are inclusive of GST</p> */}
                <p>Available on Web & Android & iOS</p>
                <div className="flex justify-center gap-4 pt-1 text-xl text-black">
                  <DesktopOutlined />
                  <MobileOutlined />
                </div>
              </div>
            </Col>
          </Row>
        </Col>
      </Row>
    </React.Fragment>
  );
};

Pricing.propTypes = {
  onSignin: PropTypes.any,
  children: PropTypes.object,
  location: PropTypes.object,
};

export default Pricing;
