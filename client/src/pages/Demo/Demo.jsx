import React, { useEffect, useState } from "react";
import { makeStyles } from "@material-ui/core/styles";

import Button from "@material-ui/core/Button";
import Box from "@material-ui/core/Box";
import Typography from "@material-ui/core/Typography";
import Icon from "@material-ui/core/Icon";

import { Page, LinkBlock, Copyright } from "components";

import { IS_STATIC_DEMO, resetStaticDemo } from "staticDemo";
import Logo from "assets/logo_blue.svg";

const useStyles = makeStyles((theme) => ({
	logoContainer: {
		margin: "auto",
		marginTop: theme.spacing(2),
		display: "block",
		width: 200,
		height: "auto",
		objectFit: "contain",
	},
	logo: { width: "100%" },
	link: { textAlign: "right" },
}));

export const Demo = ({ history, signIn, signOut }) => {
	const c = useStyles();

	useEffect(() => {
		signOut();
	}, [signOut]);

	const [isReset, setIsReset] = useState(false);

	const reset = () => {
		resetStaticDemo();
		setIsReset(true);
	};

	const runDemo = (email, password) => {
		signIn({ email, password });
		history.push("/");
	};

	const runClientDemo = () => runDemo("pet-owner@animalysis.com", "Animalysis");

	const runVetDemo = () => runDemo("vet@animalysis.com", "Animalysis");

	return (
		<Page
			header={
				<Box className={c.head}>
					<Icon className={c.logoContainer}>
						<img className={c.logo} src={Logo} alt="logo" />
					</Icon>
					<Typography component="h1" variant="h2" align="center">
						Animalysis
					</Typography>
				</Box>
			}
			main={
				<>
					<Typography component="h2" variant="h5">
						Welcome to the demo!
					</Typography>
					<Typography gutterBottom>
						Here you can explore the app in offline mode.
						{IS_STATIC_DEMO && " Your changes are saved in this browser only."}
						{!IS_STATIC_DEMO &&
							" You can switch to the full version at any time by signing out."}
					</Typography>

					<div></div>

					<Button
						fullWidth
						color="default"
						variant="contained"
						children="Pet Owner Demo"
						onClick={runClientDemo}
					/>

					<Button
						fullWidth
						color="default"
						variant="contained"
						children="Vet Demo"
						onClick={runVetDemo}
					/>

					{IS_STATIC_DEMO && (
						<Button
							fullWidth
							size="small"
							children={isReset ? "Demo data reset" : "Reset demo data"}
							onClick={reset}
							disabled={isReset}
						/>
					)}

					{!IS_STATIC_DEMO && (
						<LinkBlock
							children="Switch to full version"
							to="/"
							variant="body2"
							className={c.link}
						/>
					)}
				</>
			}
			footer={<Copyright />}
		/>
	);
};
