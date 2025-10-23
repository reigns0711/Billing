/* eslint eqeqeq: "off" */
import React, { useEffect, useRef, useState } from "react";
import MetaTags from "react-meta-tags";
import PropTypes from "prop-types";
import {
  Button,
  Col,
  Image,
  Input,
  Row,
  Select,
  Spin,
  Typography,
  Upload,
  //   Skeleton,
  //   Select,
  //   Table,
  //   AutoComplete,
  //   Input,
  //   Spin,
  // Badge,
} from "antd";
import {
  MinusOutlined,
  //   PlusCircleOutlined,
  PlusOutlined,
  SaveOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import "./index.css";
import { useDispatch } from "react-redux";
// import moment from "moment";
import { isEmpty } from "lodash";
import useMedia from "use-media-antd-query";
// import api from "../../helpers";
import { useHistory } from "react-router";
import api from "../../helpers";
import { toast, ToastContainer } from "react-toastify";
import { FaTicket } from "react-icons/fa6";
import SimpleReactValidator from "simple-react-validator";

const CreateTicket = (props) => {
  const dispatch = useDispatch();
  const history = useHistory();

  //organisation id from login response
  const userValues = localStorage.getItem("authData");

  const userNameDetails = JSON.parse(userValues);

  const organizationId =
    !isEmpty(userNameDetails) &&
    userNameDetails.user &&
    userNameDetails.user.organizations.length > 0
      ? userNameDetails.user.organizations[0].organizationId
      : "";
  const userId =
    !isEmpty(userNameDetails) &&
    userNameDetails.user &&
    userNameDetails.user !== undefined
      ? userNameDetails.user._id
      : "";

  const media = useMedia();

  //   const stockGetPayload = {
  //     organizationId: organizationId,
  //     page: 1,
  //     limit: 10,
  //   };

  //initial state values
  const [loading, setLoading] = useState(false);
  const [categoryList, setCategoryList] = useState([]);
  const [priority, setPriority] = useState([]);
  const [descriptions, setDescriptions] = useState("");
  const [categoryOptions, setCategoryOptions] = useState([]);

  const hasFetch = useRef(false);
  useEffect(() => {
    if (hasFetch.current) return;
    hasFetch.current = true;

    api
      .post("/org/getticketcategory")
      .then((res) => {
        console.log(res.data, "response category");
        setCategoryOptions(res.data);
        return res.data;
      })
      .catch((error) => {
        Promise.reject(error);
      });

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const categoryOptionsList =
    categoryOptions && categoryOptions.length > 0
      ? categoryOptions.map((data) => {
          return {
            label: data.name,
            value: data._id,
          };
        })
      : [];

  //image state

  const [fileList, setFileList] = useState([]);

  const handleImageChange = ({ fileList: newFileList }) => {
    var fileArrayDetails =
      newFileList && newFileList.length > 0 ? newFileList[0].originFileObj : "";
    // var teamUploadValue = fileList;
    var formData = new FormData();
    formData.append("file", fileArrayDetails);
    setLoading(true);

    setTimeout(() => {
      api
        .post(`/img/upload`, formData)
        .then(async (res) => {
          if (res && res.data) {
            // teamUploadValue.push(res.data);
            // toast.success("Image Uploaded successfully");
            // setPreviewImage(res.data.file);
            setTimeout(() => {
              setLoading(false);
            }, 2000);
            await setFileList([res.data.file]);
          }
        })
        .catch((error) => {
          toast.error(
            `${
              !isEmpty(error) && error.response && error.response.data
                ? error.response.data.error
                : ""
            }`
          );
          setTimeout(() => {
            setLoading(false);
          }, 2000);
        });
    }, 1000);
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

  //   const uploadButton = (
  //     <button
  //       style={{
  //         border: 0,
  //         background: "none",
  //       }}
  //       type="button"
  //     >
  //       <PlusOutlined />
  //       <div
  //         style={{
  //           marginTop: 8,
  //           fontFamily: "Poppins",
  //           fontSize: "12px",
  //         }}
  //       >
  //         Upload Attachment
  //       </div>
  //     </button>
  //   );
  console.log(fileList, "fileList");
  const simpleValidator = useRef(new SimpleReactValidator());
  const [, forceUpdate] = useState();
  const createTicketingDetails = () => {
    if (simpleValidator.current.allValid()) {
      const obj = {
        organizationId: organizationId,
        userId: userId,
        // subject: "Dev",
        description: descriptions,
        categoryId:
          categoryList && categoryList.value !== undefined
            ? categoryList.value
            : "",
        priority:
          priority && priority.value !== undefined ? priority.value : "",
        createdBy: userId,
        attachment: fileList.length > 0 ? fileList[0] : "",
      };
      api
        .post("/org/createtiketing", obj)
        .then((res) => {
          toast.success("Tickets created successfully");
          setTimeout(() => {
            history.push("/ticketing");
          }, 1500);
          return res.data;
        })
        .catch((error) => {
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
            errorMsg || "There is a an issue while adding the post reply"
          );
          Promise.reject(error);
        });
    } else {
      simpleValidator.current.showMessages();
      forceUpdate(1);
    }
  };

  return (
    <React.Fragment>
      <div className="">
        <MetaTags>
          <title>New Ticket | Mbook</title>
        </MetaTags>
      </div>

      <Row className="border-solid rounded-sm bg-[#ffffff]">
        <Col md={24} lg={24} xl={24} xxl={24} sm={24} xs={24}>
          <div className="font-poppins border border-b-1 border-x-0 border-t-0 pl-[20px] pr-[20px] mt-2 pb-2">
            <div className="flex">
              <h1
                style={{
                  fontFamily: "Poppins",
                }}
                className="text-[16px] font-semibold"
              >
                New Ticket
              </h1>
            </div>
          </div>
        </Col>
      </Row>
      <Row
        className={
          (windowDimensions.height >= 700 && windowDimensions.height <= 767) ||
          (windowDimensions.height > 767 && windowDimensions.height < 830)
            ? "add-ticket-home-main-large-device"
            : windowDimensions.height > 830 && windowDimensions.height < 1000
            ? "add-ticket-home-extra-main-large-device"
            : windowDimensions.height > 1000
            ? "add-ticket-home-main-infinite-large-device"
            : "add-ticket-invoices-home-main"
        }
        // className="w-[100%]"
      >
        {/* print, download section */}
        <Col
          md={24}
          lg={24}
          sm={24}
          xs={24}
          className={
            windowDimensions.height > 700 && windowDimensions.height < 830
              ? "mt-[1px] h-[80%] rounded-md"
              : windowDimensions.height > 830 && windowDimensions.height < 1000
              ? "mt-[1px] h-[80%] rounded-md"
              : windowDimensions.height >= 1000
              ? "mt-[1px] h-[80%] rounded-md"
              : "rounded-md"
          }
        >
          <Row
            className={
              media === "xxl"
                ? "flex flex-row justify-center mt-3 pl-4 pb-4 pr-4"
                : media === "md"
                ? "flex flex-row justify-center mt-3 pl-4 pb-4 pr-4"
                : "flex flex-row justify-center mt-3 pl-4 pb-4 pr-4"
            }
          >
            <Col
              md={16}
              lg={16}
              xl={16}
              xxl={16}
              sm={24}
              xs={24}
              className="mt-2 bg-[#ffffff] mb-3 border border-1 rounded-md"
            >
              <Row className="w-[100%]">
                <Col
                  md={24}
                  lg={24}
                  xl={24}
                  xxl={24}
                  sm={24}
                  xs={24}
                  className=""
                >
                  <Row>
                    <Col
                      md={24}
                      lg={24}
                      xl={24}
                      xxl={24}
                      sm={24}
                      xs={24}
                      className="border border-b-1 border-x-0 border-t-0"
                    >
                      <div className="w-[100%] flex justify-between px-5 py-3 font-label">
                        <h1 className="flex font-semibold text-[15px] ml-3 mt-1">
                          <FaTicket className="text-[16px] mt-[3px] mr-1" /> New
                          Ticket
                        </h1>
                        <p className="cursor-pointer bg-[gray] rounded-md text-[white] p-2 text-[12px]">
                          Terms of use
                        </p>
                      </div>
                    </Col>
                    <Col
                      md={24}
                      lg={24}
                      xl={24}
                      xxl={24}
                      sm={24}
                      xs={24}
                      className="px-8 py-5"
                    >
                      <Row>
                        <Col
                          md={12}
                          lg={12}
                          xl={12}
                          xxl={12}
                          sm={24}
                          xs={24}
                          className="w-[100%] font-label md:pr-4 xl:pr-4 xxl:pr-4 lg:pr-4"
                        >
                          <Typography className="flex font-label text-[13px]">
                            Category <p className="text-[red] ml-1">*</p>
                          </Typography>

                          <Select
                            value={categoryList}
                            onChange={(newValue, options) =>
                              setCategoryList({
                                value: newValue,
                                label: options.label,
                              })
                            }
                            placeholder="Select Category"
                            showSearch
                            optionFilterProp="label"
                            filterOption={(input, option) =>
                              (option?.label ?? "")
                                .toLowerCase()
                                .includes(input.toLowerCase())
                            }
                            options={categoryOptionsList}
                            style={{
                              fontFamily: "Poppins",
                            }}
                            className={"w-[100%] h-[40px]"}
                          />
                          {simpleValidator.current.message(
                            "categoryList",
                            categoryList,
                            "required"
                          )}
                        </Col>
                        <Col
                          md={12}
                          lg={12}
                          xl={12}
                          xxl={12}
                          sm={24}
                          xs={24}
                          className="w-[100%] xl:mt-1 xxl:mt-1 md:mt-1 lg:mt-1 mt-4 font-label"
                        >
                          <Typography className="flex font-label text-[13px] mb-2">
                            Priority
                            {/* <p className="text-[red] ml-1">*</p> */}
                          </Typography>

                          <Select
                            value={priority}
                            onChange={(newValue, options) =>
                              setPriority({
                                value: newValue,
                                label: options.label,
                              })
                            }
                            placeholder="Select Priority"
                            showSearch
                            optionFilterProp="label"
                            filterOption={(input, option) =>
                              (option?.label ?? "")
                                .toLowerCase()
                                .includes(input.toLowerCase())
                            }
                            options={[
                              {
                                label: "High",
                                value: "high",
                              },
                              {
                                label: "Low",
                                value: "low",
                              },
                              {
                                label: "Medium",
                                value: "medium",
                              },
                            ]}
                            style={{
                              fontFamily: "Poppins",
                            }}
                            className={"w-[100%] h-[40px]"}
                          />
                        </Col>
                        <Col
                          md={24}
                          lg={24}
                          xl={24}
                          xxl={24}
                          sm={24}
                          xs={24}
                          className="w-[100%] mt-4 font-label"
                        >
                          <Typography className="flex font-label text-[13px]">
                            Description <p className="text-[red] ml-1">*</p>
                          </Typography>

                          <Input.TextArea
                            value={descriptions}
                            onChange={(e) => setDescriptions(e.target.value)}
                            placeholder="Enter description"
                            // options={partyOptions}
                            style={{
                              fontFamily: "Poppins",
                              height: "180px",
                            }}
                            className={"w-[100%]"}
                          />
                          {simpleValidator.current.message(
                            "descriptions",
                            descriptions,
                            "required"
                          )}
                        </Col>
                        <Col
                          md={24}
                          lg={24}
                          xl={24}
                          xxl={24}
                          sm={24}
                          xs={24}
                          className="w-[100%] mt-4 font-label"
                        >
                          <Typography className="flex font-label text-[13px]">
                            Attachments <p className="text-[red] ml-1">*</p>
                          </Typography>

                          <Upload
                            // action="https://660d2bd96ddfa2943b33731c.mockapi.io/api/upload"
                            // listType="picture-card"
                            fileList={fileList}
                            accept=".png, .jpeg"
                            maxCount={1}
                            // onPreview={handlePreview}
                            onChange={handleImageChange}
                            showUploadList={{
                              showDownloadIcon: true,
                              showRemoveIcon: true,
                            }}
                            beforeUpload={() => false}
                            onRemove={() => setFileList([])}
                          >
                            {fileList.length >= 1 ? (
                              <Image
                                // wrapperStyle={{
                                //   display: "none",
                                // }}
                                preview={false}
                                // preview={{
                                //   visible: previewOpen,
                                //   onVisibleChange: (visible) =>
                                //     setPreviewOpen(visible),
                                //   afterOpenChange: (visible) =>
                                //     !visible && setPreviewImage(""),
                                // }}
                                src={fileList[0]}
                              />
                            ) : (
                              <Button
                                className="font-label w-[100%]"
                                icon={<UploadOutlined />}
                              >
                                {loading ? (
                                  <div className="flex">
                                    <Spin className="mr-2" /> Uploading...
                                  </div>
                                ) : (
                                  "Choose a file"
                                )}
                              </Button>
                            )}
                            {/* {uploadButton} */}
                            {/* <Button
                              className="font-label w-[100%]"
                              icon={<UploadOutlined />}
                            >
                              Choose a file
                            </Button> */}
                          </Upload>
                          {/* {fileList.length > 0 ? (
                            <Image
                              // wrapperStyle={{
                              //   display: "none",
                              // }}
                              // preview={{
                              //   visible: previewOpen,
                              //   onVisibleChange: (visible) =>
                              //     setPreviewOpen(visible),
                              //   afterOpenChange: (visible) =>
                              //     !visible && setPreviewImage(""),
                              // }}
                              src={fileList[0]}
                            />
                          ) : (
                            ""
                          )} */}
                          {simpleValidator.current.message(
                            "fileList",
                            fileList,
                            "required"
                          )}
                        </Col>
                      </Row>
                    </Col>
                    <Col
                      md={24}
                      lg={24}
                      xl={24}
                      xxl={24}
                      sm={24}
                      xs={24}
                      className="w-[100%] flex justify-center mt-10 border border-t-1 border-x-0 border-b-0 font-label"
                    >
                      <div
                        className={
                          "w-[25%] mt-5 mb-5 flex justify-center border purchase-label text-[13px] bg-[#1a276dd4] hover:bg-[#7163c1] text-[#ffffff] rounded-sm ml-3 pl-8 pr-8 p-1.5 cursor-pointer"
                        }
                        style={{
                          fontFamily: "Poppins",
                        }}
                        onClick={() => createTicketingDetails()}
                      >
                        <SaveOutlined className="text-[14px] mr-1 mt-[1px]" />{" "}
                        <p className="mt-[2px] text-[13px]">Submit</p>
                      </div>
                    </Col>
                  </Row>
                </Col>
              </Row>
            </Col>
          </Row>
        </Col>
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

CreateTicket.propTypes = {
  location: PropTypes.any,
  itemId: PropTypes.any,
  organizationId: PropTypes.any,
  partyName: PropTypes.any,
  ledgerLoading: PropTypes.any,
};

export default CreateTicket;
