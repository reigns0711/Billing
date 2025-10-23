/* eslint eqeqeq: "off" */
import React, { useEffect, useRef, useState } from "react";
import {
  Button,
  Input,
  Image,
  //   Form,
  Col,
  Row,
  Divider,
  Typography,
  Spin,
} from "antd";
import { SafetyCertificateOutlined } from "@ant-design/icons";
// import Timer from "otp-timer";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
//components
import logoMain from "../../assets/images/logo-main-1.png";
// import indianFlag from "../../assets/images/indian-flag.png";
import "./auth.css";
// import TinyColor from "@ctrl/tinycolor";
import { emailIsValid, phoneIsValid } from "./validations";
import SimpleReactValidator from "simple-react-validator";
import { isEmpty } from "lodash";
import { useHistory } from "react-router";
import api, { setAuthToken } from "../../helpers";
import { MetaTags } from "react-meta-tags";
import madeInIndia from "../../assets/images/made-in-india-4.png";
import { toast, ToastContainer } from "react-toastify";
import moment from "moment";

const { Title } = Typography;

const RegisterNew = (props) => {
  //State maintenance
  const [otpValue, setOtpValue] = useState("");
  const [locationPosition, setLocationPosition] = useState({
    latitude: "",
    longitude: "",
  });
  const [getOtp, setGetOtp] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [fieldsValidated, setFieldsValidated] = useState(false);
  const [userValue, setUserValue] = useState("");
  const [userId, setUserId] = useState("");

  //validations
  const simpleValidator = useRef(new SimpleReactValidator());
  const [, forceUpdate] = useState();

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(function (position) {
      setLocationPosition({
        ...locationPosition,
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });
    });
    if (navigator.geolocation) {
      navigator.permissions
        .query({ name: "geolocation" })
        .then(function (result) {});
    } else {
      console.log("Geolocation is not supported by this browser.");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const history = useHistory();
  //validation change
  const validationChange = ({ target: { value: inputValue } }) => {
    const mainInput = document.getElementById("main-input");
    const current_value = inputValue.replace(/ /g, "");
    setUserValue(current_value);
    // setError("");
    if (!phoneIsValid(current_value) && !emailIsValid(current_value)) {
      document.getElementById("error-panel").style.display = "block";
      mainInput.value = current_value;
    } else {
      document.getElementById("error-panel").style.display = "none";
      if (phoneIsValid(current_value)) {
        const phoneNumberArr = [...current_value.matchAll(/\d{2}/g)].map(
          (x) => x["0"]
        );
        mainInput.value = phoneNumberArr.join(" ");
        setFieldsValidated(true);
      }
    }
  };

  //OnChange
  const onChange = (text) => {
    setOtpValue(text);
  };
  // const handleClick = (text) => {
  //   console.log("onClick:", text);
  // };
  const sharedProps = {
    onChange,
  };
  const [otpButtonDisabled, setOtpButtonDisabled] = useState(false);
  //   const [signUpButtonDisabled, setSignUpButtonDisabled] = useState(false);

  const [timeLeft, setTimeLeft] = useState(30);
  const [isActive, setIsActive] = useState(false);
  //signUp functionality
  const otpValidations = () => {
    if (simpleValidator.current.allValid()) {
      setOtpButtonDisabled(true);
      setTimeout(() => {
        setOtpButtonDisabled(false);
      }, 4000);
      const user = {
        mobileNo: userValue,
        // otp: otpValue,
      };
      api
        .post("/auth/users/register", user)
        .then((res) => {
          setUserId(res.data.userId);
          handleResend();
          setGetOtp(true);
          toast.success("OTP Sent to your mobile number");
          setOtpSent(true);
          // setError("");
          return res.data;
        })
        .catch((error) => {
          const errorMsg =
            (error &&
              error.response &&
              error.response.data &&
              error.response.data.error) ||
            (error &&
              error.response &&
              error.response.data &&
              error.response.data.message) ||
            (error && error.message);
          // setError(errorMsg);
          toast.error(errorMsg || "There is an issue while login");
          setGetOtp(false);
          setOtpSent(false);
          Promise.reject(error);
        });
      // history.push("/user-details");
    } else {
      simpleValidator.current.showMessages();
      forceUpdate(1);
    }
  };

  const signUp = () => {
    if (simpleValidator.current.allValid()) {
      setOtpButtonDisabled(true);
      setTimeout(() => {
        setOtpButtonDisabled(false);
      }, 4000);
      const user = {
        userId: userId,
        // "otp": "228100",
        latitude: locationPosition.latitude,
        longitude: locationPosition.longitude,
        // email: userValue,
        otp: otpValue,
      };
      api
        .post("/auth/users/otpverification", user)
        .then((res) => {
          // setUserId(res.data);
          setAuthToken(res.data.token);
          localStorage.setItem("authToken", res.data.token);
          localStorage.setItem("user", res.data);
          localStorage.setItem("authData", JSON.stringify(res.data));
          localStorage.setItem("loginToken", JSON.stringify(res.data));
          history.push({ pathname: "/user-details", state: res.data.user });
          return res.data;
        })
        .catch((error) => {
          const errorMsg =
            (error &&
              error.response &&
              error.response.data &&
              error.response.data.error) ||
            (error &&
              error.response &&
              error.response.data &&
              error.response.data.message) ||
            (error && error.message);
          toast.error(errorMsg || "There is an issue while login");
          // setError(errorMsg);
          // setCreateLoader(true);
          setTimeout(() => {
            // setCreateLoader(false);
          }, 2000);
          Promise.reject(error);
        });
    } else {
      simpleValidator.current.showMessages();
      forceUpdate(1);
    }
  };

  //otp condition false
  useEffect(() => {
    if (getOtp === true) {
      setTimeout(() => {
        setGetOtp(false);
      }, 45000);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [getOtp]);
  const otpInputRef = useRef(null);
  useEffect(() => {
    if ((getOtp && fieldsValidated) || (getOtp && otpSent)) {
      setTimeout(() => {
        otpInputRef.current?.focus(); // Ensure focus on the OTP input field
      }, 100);
    }
  }, [getOtp, fieldsValidated, otpSent]);

  //button styles

  console.log(otpValue, "otpValue");
  console.log(timeLeft, "timeLeft");
  useEffect(() => {
    let timer;
    if (isActive == true) {
      timer = setTimeout(() => {
        if (timeLeft == 0) {
          setTimeLeft(0);
          //   setIsActive(false);
        } else {
          setTimeLeft((prev) => prev - 1);
        }
      }, 1000);
    } else if (timeLeft == 1) {
      setTimeLeft(0);
    }
    return () => clearTimeout(timer);
    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive, timeLeft]);

  const handleResend = () => {
    setTimeLeft(30);
    setIsActive(true);
    // Trigger your resend OTP logic here
  };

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

  return (
    <React.Fragment>
      <div className="">
        <MetaTags>
          <title>Create Account | Mbook</title>
        </MetaTags>
      </div>
      <Col
        md={24}
        xl={24}
        xxl={24}
        sm={24}
        lg={24}
        xs={24}
        className="register-new-form-main"
      >
        <Row
          justify="center"
          align={
            windowDimensions.height >= 700 && windowDimensions.height < 800
              ? "top"
              : windowDimensions.height >= 800 && windowDimensions.height < 900
              ? "top"
              : windowDimensions.height >= 900 && windowDimensions.height < 1000
              ? "middle"
              : windowDimensions.height >= 1000 &&
                windowDimensions.height < 1100
              ? "middle"
              : windowDimensions.height >= 1100 &&
                windowDimensions.height < 1200
              ? "middle"
              : windowDimensions.height >= 1200 && "middle"
          }
          style={{
            minHeight:
              windowDimensions.height >= 700 && windowDimensions.height < 800
                ? "94vh"
                : windowDimensions.height >= 800 &&
                  windowDimensions.height < 900
                ? "94vh"
                : windowDimensions.height >= 900 &&
                  windowDimensions.height < 1000
                ? "100vh"
                : windowDimensions.height >= 1000 &&
                  windowDimensions.height < 1100
                ? "100vh"
                : windowDimensions.height >= 1100 &&
                  windowDimensions.height < 1200
                ? "100vh"
                : windowDimensions.height >= 1200
                ? "100vh"
                : "100vh",
          }}
          className={"w-[100%] mt-[20px]"}
        >
          <Col
            md={11}
            xl={7}
            xxl={
              windowDimensions.width >= 1700 && windowDimensions.width < 2200
                ? 5
                : windowDimensions.width >= 2200
                ? 5
                : 6
            }
            lg={8}
            sm={14}
            xs={18}
            className={
              windowDimensions.height < 700
                ? // ? "bg-[white] relative h-[70vh] my-page shadow-lg rounded-lg xxl:p-5 p-6"
                  "bg-[white] relative h-[75vh] my-page shadow-lg rounded-lg xxl:p-5 p-6"
                : windowDimensions.height < 700 && isActive === true && getOtp
                ? "bg-[white] relative h-[75vh] my-page shadow-lg rounded-lg xxl:p-5 p-6"
                : //  ? "bg-[white] relative h-[83vh] my-page shadow-lg rounded-lg xxl:p-5 p-6"
                  "bg-[white] relative my-page shadow-lg rounded-lg xxl:p-5 p-6"
            }
          >
            <Row className="w-[100%]">
              <Col md={24} xl={24} xxl={24} sm={24} lg={24} xs={24}>
                <Link to={"/"} className="flex justify-center w-[100%]">
                  <Image
                    src={logoMain}
                    preview={false}
                    width={40}
                    height={40}
                  />
                  <h1 className="ml-1 font-label font-semibold text-[30px] text-[black]">
                    Mbook
                  </h1>
                </Link>
              </Col>
              <Col md={24} xl={24} xxl={24} sm={24} lg={24} xs={24}>
                <div
                  style={{
                    fontFamily: "Poppins",
                  }}
                  className="mb-2 mt-2 text-[black] text-start"
                >
                  <h1 className="flex text-[black] text-[18px] font-semibold">
                    Get started with your email or phone number
                    {/* Login with your email or mobile number */}
                  </h1>
                </div>
              </Col>
              <Col
                md={24}
                xl={24}
                xxl={24}
                sm={24}
                lg={24}
                xs={24}
                className="mt-4"
              >
                <Input
                  className="p-2 w-[100%] font-label"
                  id="main-input"
                  name="userValue"
                  value={userValue}
                  style={{
                    fontFamily: "Poppins",
                  }}
                  maxLength={fieldsValidated === true ? 10 : 30}
                  rootClassName="font-label"
                  prefix={"+91"}
                  placeholder="Enter you 10 digit mobile number"
                  onChange={validationChange}
                />
                {isActive === true && userValue && timeLeft > 0 ? (
                  <div className="flex">
                    <p className="font-label text-[#86868b] text-[11px] text-start mt-1 mb-1">
                      {`Otp Sent to ${userValue}`}
                    </p>
                    <p
                      onClick={() => {
                        setGetOtp(false);
                        setIsActive(false);
                      }}
                      className="ml-1 mt-1 text-[blue] font-label text-[12px] cursor-pointer"
                    >
                      Edit
                    </p>
                  </div>
                ) : (
                  <p className="font-label text-[#86868b] text-[11px] text-start mt-1 mb-1">
                    {"We will be sending an OTP to this number"}
                  </p>
                )}

                <p className="text-start text-[11px] font-label text-[red] mt-2 mb-3">
                  {simpleValidator.current.message(
                    "Email or mobile",
                    userValue,
                    "required"
                  )}
                </p>
                <div
                  id="error-panel"
                  style={{
                    display: "none",
                    marginTop: "-15px",
                    marginBottom: "10px",
                  }}
                >
                  {isEmpty(userValue) ? (
                    ""
                  ) : (
                    <p className="text-start text-[#ff0000]">
                      The email or mobile field is not valid
                    </p>
                  )}
                </div>
                {isActive === true && userValue && timeLeft > 0 ? (
                  <>
                    {/* <Flex
                           gap="middle"
                           align="flex-start"
                           style={{
                             marginTop: "10px",
                             marginBottom: "20px",
                             marginLeft: "10px",
                           }}
                           vertical
                         > */}
                    <Row className="flex justify-center w-[100%]">
                      <Title
                        style={{
                          marginBottom: "-5px",
                        }}
                        level={6}
                      ></Title>
                      <Input.OTP
                        ref={otpInputRef}
                        formatter={(str) => str.toUpperCase()}
                        {...sharedProps}
                      />
                    </Row>
                    {/* </Flex>{" "} */}
                  </>
                ) : (
                  ""
                )}
                {/* {isActive === false ? ( */}
                <div className="w-[100%] mt-7">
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
                      otpButtonDisabled
                        ? "pointer-events-none opacity-1 bg-[#7a8edd] flex auth-login-label text-[14px] p-4 w-[100%] hover:scale-105 transition-transform duration-300"
                        : "flex auth-login-label text-[14px] p-4 w-[100%] hover:scale-105 transition-transform duration-300"
                    }
                    onClick={
                      isActive === true && getOtp ? signUp : otpValidations
                    }
                  >
                    <p className="mr-1">{otpButtonDisabled ? <Spin /> : ""}</p>{" "}
                    {
                      // otpLoader
                      //   ? "Loading..."
                      //   :
                      isActive === true
                        ? "Verify with OTP"
                        : "Create Account >>"
                    }
                  </Button>
                </div>
                {/* ) : (
                       ""
                     )} */}

                {isActive === true && timeLeft > 1 ? (
                  <p className="font-label text-[12px] text-center text-sm text-[red] mt-1">
                    Resend OTP in {timeLeft} sec
                  </p>
                ) : (
                  timeLeft === 0 &&
                  userValue && (
                    <div className="flex justify-center mt-2">
                      <button
                        onClick={() => otpValidations()}
                        className="font-label text-center text-[#eb3e43] underline"
                      >
                        Resend OTP
                      </button>
                    </div>
                  )
                )}
              </Col>
              <Col md={24} xl={24} xxl={24} sm={24} lg={24} xs={24}>
                <Divider
                  style={{
                    fontWeight: 600,
                    fontFamily: "Poppins",
                    marginTop: "15px",
                    fontSize: "16px",
                  }}
                >
                  {" "}
                  <SafetyCertificateOutlined /> 100% secure
                </Divider>
                {/* <div className="flex justify-center mt-[50px] w-[100%]">
                  <Button
                    // type="dashed"
                    href="/login"
                    className="cursor-pointer text-[13px] p-3 auth-login-label"
                    // onClick={() => history.push("/employee-login")}
                  >
                    Login
                  </Button>
                </div> */}
                {/* <div className="flex flex-row justify-center mt-[20px] w-[100%]">
                  <Image
                    src={madeInIndia}
                    alt="Made in India"
                    className="w-auto mr-2"
                    preview={false}
                    width={100}
                    height={80}
                  />
                </div> */}
                <div
                  className={
                    windowDimensions.height < 700
                      ? "flex flex-col justify-center mt-[30px] mb-[15px] w-[100%]"
                      : "flex flex-col justify-center mt-[30px] mb-[15px] w-[100%]"
                  }
                >
                  {/* <h1 className="font-label text-[#86868b] text-[11px]">
                    By continuing you agree to our Terms & Policy
                  </h1>{" "} */}
                  <p className="font-label text-[#86868b] text-[12px]">
                    {/* ©{moment().format("YYYY")} Mbook, Mequals Technologies
                    Private Limited. All rights reserved. */}
                    Made in India <span className="font-semibold"> |</span>
                    {"  "}
                    All rights reserved ©{moment().format("YYYY")}
                  </p>
                </div>
              </Col>
              <Col md={24} xl={24} xxl={24} sm={24} lg={24} xs={24}>
                <div
                  className={
                    "absolute bottom-[-55px] center-0 flex flex-row justify-center mt-[-40px] w-[100%]"
                  }
                >
                  <Image
                    src={madeInIndia}
                    alt="Made in India"
                    className="w-auto mr-2"
                    preview={false}
                    width={75}
                    height={75}
                  />
                </div>
              </Col>
            </Row>
          </Col>
          <Col
            md={24}
            xl={24}
            xxl={24}
            sm={24}
            lg={24}
            xs={24}
            className={
              windowDimensions.height > 900 && windowDimensions.height < 1000
                ? "mt-[-190px]"
                : windowDimensions.height >= 1000
                ? "mt-[-234px]"
                : ""
            }
          >
            <div className="flex flex-col justify-center mt-4 mb-6 w-[100%]">
              <h1 className="font-label text-[#86868b] text-[12px]">
                By continuing you agree to our Terms & Policy
              </h1>
              <p className="font-label text-[#86868b] text-[12px]">
                ©{moment().format("YYYY")} Mbook. All rights reserved
                {/* ©{moment().format("YYYY")} Mbook, Mequals Technologies. All
                rights reserved */}
              </p>
            </div>
          </Col>
        </Row>
      </Col>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        style={{
          fontSize: "12px",
          fontFamily: "Poppins",
        }}
        pauseOnHover
        theme="dark"
      />
    </React.Fragment>
  );
};

RegisterNew.propTypes = {
  onSignin: PropTypes.any,
};

export default RegisterNew;
