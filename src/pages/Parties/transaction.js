import React, { useEffect, useState } from "react";
import MetaTags from "react-meta-tags";
import PropTypes from "prop-types";
import { Badge, Col, Row, Select, Skeleton, Table } from "antd";
import "./index.css";
// import { useHistory } from "react-router";
import { BiCalendar } from "react-icons/bi";
import { loadPartiesTransaction } from "../../store/parties/actions";
import { useDispatch, useSelector } from "react-redux";
import moment from "moment";
import { isEmpty } from "lodash";

const Transactions = (props) => {
  const [loading, setLoading] = useState(false);

  const dispatch = useDispatch();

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

  const partyListId = {
    organizationId: userInfoDetails,
    partyId: partyData._id,
  };
  //api loader
  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 2000);
    dispatch(loadPartiesTransaction(partyListId));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  //Reducer state
  const { parties_transaction_list = [] } = useSelector(
    (state) => state.Parties
  );

  const tableData =
    parties_transaction_list && parties_transaction_list.length > 0
      ? parties_transaction_list.map((data, index) => {
          return {
            index: index + 1,
            quantity: data.Quantity,
            closingStock: data.closingStock,
            date: data.createdAt
              ? moment(data.createdAt).format("DD-MM-YYYY")
              : "-",
            itemId: data.itemId,
            organizationId: data.organizationId,
            serialIds: data.serialIds,
            amount: data.totalAmount ? "₹ " + data.totalAmount : "₹ 0",
            transactionNumber: data.salesinvoiceNo
              ? data.salesinvoiceNo
              : data.quotationNo
              ? data.quotationNo
              : data.purchaseinvoiceNo
              ? data.purchaseinvoiceNo
              : data.salesreturninvoiceNo
              ? data.salesreturninvoiceNo
              : "--",
            transactionType: data.transActionType,
            status: (
              <Badge
                className={
                  data.billStatus &&
                  data.billStatus.length > 0 &&
                  data.billStatus[0].statusName === "paid"
                    ? "bg-[#edf6ef] capitalize font-label text-[12px] font-semibold rounded-md text-[#49a563] p-2"
                    : "bg-[#f1e7e9] capitalize font-label text-[12px] font-semibold rounded-md text-[#d01717] p-2"
                }
              >
                {data.billStatus &&
                  data.billStatus.length > 0 &&
                  data.billStatus[0].statusName}
              </Badge>
            ),
            updatedAt: data.updatedAt
              ? moment(data.updatedAt).format("DD-MM-YYYY")
              : "-",
            _id: data._id,
          };
        })
      : [];

  //State data section
  // const [downloadLoading, setDownloadLoading] = useState(false);
  const [selectDays, setSelectDays] = useState([]);
  const HeaderData = [
    {
      key: "date",
      title: <p className="font-label text-[13px]">Date</p>,
      dataIndex: "date",
      sorter: (a, b) => a.date.length - b.date.length,
    },
    {
      key: "transactionType",
      title: <p className="font-label text-[13px]">Transaction Type</p>,
      dataIndex: "transactionType",
    },
    {
      key: "transactionNumber",
      title: <p className="font-label text-[13px]">Transaction No</p>,
      dataIndex: "transactionNumber",
    },
    {
      key: "amount",
      title: <p className="font-label text-[13px]">Amount</p>,
      dataIndex: "amount",
      sorter: (a, b) => a.amount.length - b.amount.length,
    },

    {
      key: "status",
      title: <p className="font-label text-[13px]">Status</p>,
      dataIndex: "status",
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

            {/* <Col span={8}>
              {loading ? (
                <Skeleton.Input className="w-[100%]"></Skeleton.Input>
              ) : (
                <Select
                  placeholder="Select Transation Type"
                  options={transactionsList}
                  value={transactionType}
                  onChange={(e) => setTransactionType(e)}
                  className="h-[40px] w-[100%]"
                />
              )}
            </Col> */}
          </Row>
        </Col>
        <Col span={24} className="mt-4">
          <div>
            <Table
              style={{
                overflow: "hidden",
                cursor: "pointer",
                fontFamily: "Poppins",
              }}
              bordered
              columns={HeaderData}
              dataSource={tableData}
              pagination={{
                defaultPageSize: 50,
                showSizeChanger: true,
                pageSizeOptions: ["5", "10", "20", "30"],
              }}
              sortDirections={"ascend"}
              loading={loading ? true : false}
              showSorterTooltip={"sorter-icon"}
              rowClassName={"font-label text-[13px]"}
              // onRow={partiesRoutes}
              // rowHoverable={partiesRoutes}
              // sticky=""

              // rowSelection={{
              //   type: selectionType,
              //   ...rowSelection,
              // }}
              // rowSelection={true}
              // rowSelection={partiesRoutes}
              scroll={{ y: windowDimensions.height > 700 ? "50vh" : 210 }}
            />
          </div>
        </Col>
      </Row>
    </React.Fragment>
  );
};

Transactions.propTypes = {
  location: PropTypes.any,
  partyId: PropTypes.any,
  organizationId: PropTypes.any,
};

export default Transactions;
