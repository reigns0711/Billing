import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import MetaTags from "react-meta-tags";
import { Col, Row, Select, Spin, Skeleton, Table } from "antd";
import PropTypes from "prop-types";
import { DownloadOutlined, PrinterFilled } from "@ant-design/icons";
import { BiCalendar } from "react-icons/bi";
import { isEmpty } from "lodash";
import "./index.css";
import { loadItems } from "../../store/items/actions";
import { itemHeaders } from "./data";
import ReactToPrint from "react-to-print-advanced";

const ItemWiseReport = (props) => {
  const dispatch = useDispatch();

  const [loading, setLoading] = useState(false);
  // const [downloadLoading, setDownloadLoading] = useState(false);

  //organisation id from login response
  const userName = localStorage.getItem("authData");

  const userNameDetails = JSON.parse(userName);

  const userInfoDetails =
    !isEmpty(userNameDetails) &&
    userNameDetails.user &&
    userNameDetails.user.organizations.length > 0
      ? userNameDetails.user.organizations[0].organizationId
      : "";

  const partyData =
    props.location && props.location.state ? props.location.state.data : "";

  const itemListId = {
    organizationId: userInfoDetails,
    partyId: partyData._id,
  };

  //api loader
  useEffect(() => {
    dispatch(loadItems(itemListId));
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 2000);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  //Reducer state
  const { items_list = [] } = useSelector((state) => state.Items);

  const tableData =
    items_list && items_list.length > 0
      ? items_list.map((data, index) => {
          const categoryName =
            props.categoryOptions && props.categoryOptions.length > 0
              ? props.categoryOptions.find(
                  (category) => category.value === data.categoryId
                )
              : "";

          const categoryNameValue = !isEmpty(categoryName)
            ? categoryName.label
            : "";

          return {
            index: index + 1,
            itemName: data.itemName,
            _id: data._id,
            itemCode: data.itemCode,
            salesPrice: data.salesPrice.toLocaleString("en-IN"),
            purchasePrice: data.purchasePrice.toLocaleString("en-IN"),
            stockQTY: data.noofStock,
            batchDetails: data.batchDetails,
            createdAt: data.createdAt,
            createdBy: data.createdBy,
            customFields: data.customFields,
            categoryId: data.categoryId,
            categoryName: data.categoryName,
            categoryNameValue: categoryNameValue,
            gstPercentageId: data.gstPercentageId,
            gstPercentageName: data.gstPercentageName,
            serialMeasuringId: data.serialMeasuringId,
            serialMeasuringName: data.serialMeasuringName,
            image: data.image,
            itemNameValue: data.itemName,
            itemCodeValue: data.itemCode,
            salesPriceValue: data.salesPrice.toLocaleString("en-IN"),
            purchasePriceValue: data.purchasePrice.toLocaleString("en-IN"),
            purchasePriceAmount: data.purchasePrice,
            stockQTYValue: data.noofStock,
            categoryIdValue: data.categoryId,
            descriptionValue: data.description,
            // categoryNameValue: data.categoryName,
            isProduct: data.isProduct,
            isService: data.isService,
            measuringId: data.measuringId,
            description: data.description,
            serialDetails: data.serialDetails,
            // serialMeasuringId: data.serialMeasuringId,
            updatedAt: data.updatedAt,

            status: data.status,
          };
        })
      : [];

  const [selectDays, setSelectDays] = useState([]);
  const [downloadLoading, setDownloadLoading] = useState(false);
  const [stockPrint, setStockPrint] = useState(false);
  const stockRef = useRef(null);
  //Download functionality
  const downloadFile = ({ data, fileName, fileType }) => {
    const blob = new Blob([data], { type: fileType });

    const a = document.createElement("a");
    a.download = fileName;
    a.href = window.URL.createObjectURL(blob);
    const clickEvt = new MouseEvent("click", {
      view: window,
      bubbles: true,
      cancelable: true,
    });
    a.dispatchEvent(clickEvt);
    a.remove();
  };

  const exportToCsv = () => {
    setDownloadLoading(true);

    setTimeout(() => {
      let headerData = [
        "Name, Item Code, Sales Qty, Sales Amount, Category Name, Purchase Amount",
      ];

      let usersCsv = !isEmpty(tableData)
        ? tableData.reduce((acc, user) => {
            const {
              itemName,
              itemCode,
              stockQTY,
              salesPriceValue,
              categoryName,
              purchasePriceAmount,
            } = user;
            acc.push([
              itemName,
              itemCode,
              stockQTY,
              salesPriceValue,
              categoryName,
              purchasePriceAmount,
            ]);

            console.log("test", acc);
            return acc;
          }, [])
        : false;
      console.log(usersCsv, "usersCsv");

      const usersList =
        !isEmpty(usersCsv) && usersCsv.length > 0 ? usersCsv : [];

      downloadFile({
        data: [...headerData, ...usersList].join("\n"),
        fileName: "ItemReports.csv",
        fileType: "text/csv",
      });
      setDownloadLoading(false);
    }, 2500);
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
          <title>Parties | Mbook</title>
        </MetaTags>
      </div>

      <Row className="border-solid rounded-sm bg-[#ffffff]">
        <Col span={24}>
          <Row>
            <Col span={8} className="mr-3">
              {loading ? (
                <Skeleton.Input className="w-[100%]"></Skeleton.Input>
              ) : (
                <Select
                  suffixIcon={<BiCalendar size={16} />}
                  placeholder="Select Days"
                  value={selectDays}
                  onChange={(e) => setSelectDays(e)}
                  className="h-[40px] w-[100%]"
                />
              )}
            </Col>

            <Col xl={8} xxl={8} sm={24} xs={24} md={8} lg={8}>
              <Row className="flex">
                <Col span={12} className="pr-3 cursor-pointer">
                  {loading ? (
                    <Skeleton.Input className="w-[100%] mr-2"></Skeleton.Input>
                  ) : (
                    <div
                      onClick={() => exportToCsv()}
                      className="flex border p-2 font-label rounded-md border-1 text-center"
                    >
                      {downloadLoading ? (
                        <p className="flex">
                          <Spin className="mr-2" /> Downloading
                        </p>
                      ) : (
                        <div className="flex justify-between">
                          <DownloadOutlined className="text-[16px] mr-3" />{" "}
                          Download
                        </div>
                      )}
                    </div>
                  )}
                </Col>
                <Col
                  md={12}
                  lg={12}
                  sm={24}
                  xs={24}
                  className="pr-3 cursor-pointer"
                >
                  {loading ? (
                    <Skeleton.Input className="w-[100%]"></Skeleton.Input>
                  ) : (
                    <div
                      className="cursor-pointer w-[100%]"
                      onClick={() => {
                        setStockPrint(true);
                        setTimeout(() => {
                          setStockPrint(false);
                        }, 4000);
                      }}
                    >
                      <ReactToPrint
                        documentTitle={`ItemWiseReport.pdf`}
                        pageStyle="@page { size: A4; margin: 5mm }" // Optional custom print styles */}
                        trigger={() => (
                          <div
                            style={{
                              fontFamily: "Poppins",
                            }}
                            className=" track-wider flex border justify-center pt-2 pb-2 pl-2 pr-4 rounded-md border-1 text-start lg:text-center xl:text-center"
                          >
                            {stockPrint ? (
                              <p className="flex">
                                <Spin className="mr-2" /> Loading
                              </p>
                            ) : (
                              <div className="flex">
                                <PrinterFilled className="cursor-pointer text-[16px] mr-3" />
                                Print
                              </div>
                            )}
                          </div>
                        )}
                        delay={1500}
                        content={() => stockRef.current}
                      />
                    </div>
                  )}
                </Col>
              </Row>
            </Col>
          </Row>
        </Col>
        <Col span={24} className="mt-4">
          <div ref={stockRef} className={stockPrint ? "mt-5" : ""}>
            <Table
              style={{
                overflow: "hidden",
                cursor: "pointer",
                fontFamily: "Poppins",
              }}
              bordered
              columns={itemHeaders}
              dataSource={tableData}
              sortDirections={"ascend"}
              loading={loading ? true : false}
              rowClassName={"font-label text-[13px]"}
              pagination={stockPrint ? false : true}
              showSorterTooltip={"sorter-icon"}
              // onRow={partiesRoutes}
              // rowHoverable={partiesRoutes}
              // sticky=""

              // rowSelection={{
              //   type: selectionType,
              //   ...rowSelection,
              // }}
              // rowSelection={true}
              // rowSelection={partiesRoutes}
              scroll={
                stockPrint
                  ? undefined
                  : {
                      x: "max-content",
                      y: windowDimensions.height > 700 ? "54vh" : 210,
                    }
              }
            />
          </div>
        </Col>
      </Row>
    </React.Fragment>
  );
};

ItemWiseReport.propTypes = {
  location: PropTypes.any,
  partyId: PropTypes.any,
  categoryOptions: PropTypes.any,
  organizationId: PropTypes.any,
};

export default ItemWiseReport;
