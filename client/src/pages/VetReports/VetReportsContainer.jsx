import React from "react";
import { connect } from "react-redux";

import { getIsReadOnly } from "redux/user/user-selectors";
import {
	setRows,
	toggleSeenHidden,
} from "redux/reports-history/reports-history-actions";
import {
	initTable,
	sortRows,
} from "redux/reports-history/reports-history-operations";
import { modifyReport } from "redux/pets/pets-operations";
import { setError } from "redux/error/error-actions";

import { VetReports } from "./VetReports";

// --------------------------------------------------------------

const mapStateToProps = (state) => ({
	query: state.reportsHistory.query,
	seenHidden: state.reportsHistory.seenHidden,
	isDemo: getIsReadOnly(state),
});

const mapDispatchToProps = (dispatch) => ({
	initTable: (data) => dispatch(initTable(data)),
	sortRows: (data) => dispatch(sortRows(data)),
	modifyReport: (data) => dispatch(modifyReport(data)),
	setRows: (data) => dispatch(setRows(data)),
	toggleSeenHidden: (data) => dispatch(toggleSeenHidden(data)),
	setError: (data) => dispatch(setError(data)),
});

const VetReportsContainer = (props) => <VetReports {...props} />;

export default connect(
	mapStateToProps,
	mapDispatchToProps
)(VetReportsContainer);
