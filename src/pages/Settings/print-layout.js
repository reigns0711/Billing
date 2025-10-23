import React, { useEffect, useRef, useState } from "react";
import MetaTags from "react-meta-tags";
import PropTypes from "prop-types";
import {
  Col,
  // Input,
  Modal,
  Row,
  // Switch,
  Typography,
  // Divider,
  Checkbox,
  Image,
  Tooltip
  // Skeleton,
} from "antd";
import "./index.css";
import { ExclamationCircleOutlined } from "@ant-design/icons";
import printInvoice from "../../assets/images/purchase-layout.jpg";
import printInvoiceA5 from "../../assets/images/a5.png";
import { isEmpty } from "lodash";
import api from "../../helpers";
import { toast, ToastContainer } from "react-toastify";
import SimpleReactValidator from "simple-react-validator";
import { useHistory } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { loadOrganizationList } from "../../store/organisation/actions";
import PlayButton from "../../assets/images/play-button.png";

const PrintLayout = (props) => {
  const history = useHistory();
  const dispatch = useDispatch();
  //validations
  const simpleValidator = useRef(new SimpleReactValidator());
  const [, forceUpdate] = useState();

  // const [response, setResponse] = useState("");
  const [cancelConfirmation, setCancelConfirmation] = useState(false);
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);

  const { organization_list = [] } = useSelector((state) => state.Organisation);

  // mobile & email from login response
  const userName = localStorage.getItem("authData");

  const userNameDetails = !isEmpty(userName) ? JSON.parse(userName) : "";

  const organizationId =
    !isEmpty(userNameDetails) &&
    userNameDetails.user &&
    userNameDetails.user.organizations.length > 0
      ? userNameDetails.user.organizations[0].organizationId
      : "";
  const userId = !isEmpty(userNameDetails) ? userNameDetails.user._id : "";

  const usersList = { userId: userId, organizationId: organizationId };

  //local state values

  const [layoutOption, setLayoutOption] = useState("");
  console.log(layoutOption, "layoutOption");
  //update api integrations
  const updateUserAccount = () => {
    if (simpleValidator.current.allValid()) {
      setIsButtonDisabled(true);
      setTimeout(() => {
        setIsButtonDisabled(false);
      }, 4000);
      const userAccountList = {
        organizationId: organizationId,
        printFormat: layoutOption,
        // email: email,
      };

      api
        .post("/org/updateorganizationsheet", userAccountList)
        .then((res) => {
          dispatch(loadOrganizationList(usersList));
          // dispatch(loadOrganizationList(usersList));
          toast.success("Print Settings Layout changed successfully");
          return res.data;
        })
        .catch((error) => {
          // setError(error);
          const errorMsg =
            (error &&
              error.response &&
              error.response.data &&
              error.response.data.message) ||
            (error &&
              error.response &&
              error.response.data &&
              error.response.data.error);
          toast.error(
            errorMsg || "There is a an issue while updating the print settings"
          );
          Promise.reject(error);
        });
    } else {
      simpleValidator.current.showMessages();
      forceUpdate(1);
    }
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

  useEffect(() => {
    if (organization_list && organization_list.printFormat !== undefined) {
      setLayoutOption(organization_list.printFormat);
    }
  }, [organization_list]);

  console.log(organization_list, "organization_list");

  //video
  const [open, setOpen] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleEnded = () => {
      video.currentTime = 0;
      video.play();
    };

    video.addEventListener("ended", handleEnded);

    return () => {
      video.removeEventListener("ended", handleEnded);
    };
  }, []);

  return (
    <React.Fragment>
      <div className="">
        <MetaTags>
          <title>Print Settings | Mbook</title>
        </MetaTags>
      </div>

      <Row className="border-solid rounded-md bg-[#ffffff] pb-10">
        {/* <Skeleton.Input
          style={{
            padding: "5px",
            width: "100%",
          }}
          active={true}
          size={"large"}
        > */}
        <Col span={24} className="border border-b-1 border-y-0 border-t-0">
          <div className="account-settings-main pl-[10px] pr-[10px] mt-4">
            <div className="flex">
              <div className="ml-2 account-sub-header">
                <div className="flex">
                  <h1 className="text-[18px] mb-[1px] mt-2 font-semibold leading-tight">
                    Print Settings
                  </h1>
                  <Tooltip
                    title="Tutorial video"
                    placement="right"
                    rootClassName="text-[10px]"
                  >
                    <div
                      className="cursor-pointer ml-1 mt-3"
                      onClick={() => setOpen(true)}
                    >
                      <img
                        src={PlayButton}
                        alt="playButton"
                        className="w-[1.3rem] h-[1.3rem]"
                      />
                    </div>
                  </Tooltip>
                </div>
                <p className="text-[12.5px]">Manage your print settings</p>
              </div>
            </div>
            {open && (
              <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50">
                <div className="bg-white p-4 rounded-lg relative">
                  <button
                    onClick={() => setOpen(false)}
                    className="absolute top-2 right-2 text-gray-500"
                  >
                    ✖
                  </button>
                  <video
                    ref={videoRef}
                    // style={{ maxWidth: "100%", height: "auto" }}
                    style={{ width: "800px", objectFit: "cover" }}
                    controls
                    autoPlay
                    loop
                  >
                    <source
                      src="https://www.w3schools.com/html/mov_bbb.mp4"
                      type="video/mp4"
                    />
                    Your browser does not support the video tag.
                  </video>
                </div>
              </div>
            )}
            <div className="mt-3">
              <div className="flex">
                <div
                  onClick={() => {
                    setCancelConfirmation(true);
                  }}
                  style={{
                    fontFamily: "Poppins",
                    fontSize: "13px",
                  }}
                  className="border rounded-md hover:bg-[#efefef] ml-3 pl-6 pr-6 p-1 cursor-pointer"
                >
                  Cancel
                </div>
                <div
                  style={{
                    opacity: isButtonDisabled ? 2 : "",
                    pointerEvents: isButtonDisabled ? "none" : "",
                    cursor: isButtonDisabled ? "not-allowed" : "pointer",
                    fontFamily: "Poppins",
                    fontSize: "13px",
                  }}
                  onClick={() => updateUserAccount()}
                  className="border bg-[#1a276dd4] hover:bg-[#7163c1] text-[#ffffff] rounded-md ml-3 pl-6 pr-6 p-1.5"
                >
                  Save Changes
                </div>
              </div>
            </div>
          </div>
        </Col>
        <Col
          md={24}
          sm={24}
          xs={24}
          className={
            windowDimensions.height > 700 && windowDimensions.height < 800
              ? "add-business-main-low-device"
              : windowDimensions.height > 800 && windowDimensions.height < 900
              ? "add-business-main-medium-device"
              : windowDimensions.height > 900 && windowDimensions.height < 1000
              ? "add-business-main-large-device"
              : windowDimensions.height >= 1000 &&
                windowDimensions.height < 1100
              ? "add-business-main-extra-large-device"
              : windowDimensions.height >= 1100
              ? "add-business-main-infinite-large-device"
              : "add-business-main"
          }
        >
          <Row className="w-[100%] pt-2 pb-2 pl-4">
            <Col
              md={8}
              xl={8}
              xxl={8}
              lg={8}
              sm={24}
              xs={24}
              className="border border-r-1 border-y-0 border-l-0"
            >
              <Row className="w-[100%] bg-gray-50 p-2 border border-x-0 pl-5 pr-5 mb-3">
                {" "}
                <h1 className="text-[#084d7b] account-sub-header font-medium">
                  Print Layout
                </h1>
              </Row>
              <Row className="w-[100%] pl-2 mb-3">
                <div className="w-[100%] pr-4">
                  <h1 className="account-sub-header text-[12px] font-medium">
                    Select your invoice layout
                  </h1>

                  <div className="gst-register-card w-[100%]">
                    <Typography className="font-label">A4</Typography>
                    <Checkbox
                      checked={layoutOption === "A4"}
                      onChange={() => setLayoutOption("A4")}
                    ></Checkbox>
                  </div>
                  <div className="gst-register-card w-[100%]">
                    <Typography className="font-label">A5</Typography>
                    <Checkbox
                      checked={layoutOption === "A5"}
                      onChange={() => setLayoutOption("A5")}
                    ></Checkbox>
                  </div>
                </div>
              </Row>
            </Col>

            <Col
              md={16}
              xl={16}
              xxl={16}
              lg={16}
              sm={24}
              xs={24}
              className="border border-r-1 border-y-0 border-l-0"
            >
              {" "}
              <Row className="w-[100%] bg-gray-50 p-2 border border-x-0 pl-5 pr-5 mb-3">
                {" "}
                <h1 className="text-[#084d7b] account-sub-header font-medium">
                  Preview
                </h1>
              </Row>
              <Row className="w-[100%] pl-2 mb-3">
                {layoutOption === "A5" ? (
                  <div className="w-[100%] flex justify-center pl-2 mb-3">
                    <Image
                      preview={false}
                      src={printInvoiceA5}
                      width={"100%"}
                      height={"95%"}
                    />
                  </div>
                ) : (
                  <div className="w-[100%] flex justify-center pl-2 mb-3">
                    <Image
                      preview={false}
                      src={printInvoice}
                      width={"80%"}
                      height={"100%"}
                    />
                  </div>
                )}
              </Row>
            </Col>
          </Row>
        </Col>
        <Modal
          open={cancelConfirmation}
          onOk={() => {
            setCancelConfirmation(false);
            history.push("/dashboard");
          }}
          closeIcon
          maskClosable={false}
          rootClassName="p-15 h-[300px]"
          okText={"Yes, Leave"}
          cancelText={"No, Stay"}
          onCancel={() => {
            setCancelConfirmation(false);
          }}
          footer={(_, { OkBtn, CancelBtn }) => (
            <div className="text-center flex justify-center">
              <div className="mr-3">
                <OkBtn />
              </div>
              <CancelBtn />
            </div>
          )}
          width={500}
        >
          <div
            style={{
              fontFamily: "Poppins",
            }}
            className="text-center w-[100%]"
          >
            <ExclamationCircleOutlined className="mb-2 text-center text-[#f1c40f] font-bold text-[44px]" />
            <h1 className="text-center text-[18px] font-bold">
              Are you sure you want to leave this page?
            </h1>
          </div>
        </Modal>
      </Row>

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
        }}
        pauseOnHover
        theme="dark"
      />
    </React.Fragment>
  );
};
PrintLayout.propTypes = {
  location: PropTypes.any,
};

export default PrintLayout;
