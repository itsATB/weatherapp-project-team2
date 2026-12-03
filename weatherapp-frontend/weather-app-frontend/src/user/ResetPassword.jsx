import { useState } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { AiFillEye, AiFillEyeInvisible } from "react-icons/ai";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  PASSWORD_MIN_LENGTH,
  PASSWORD_MAX_LENGTH,
} from "../common/constants";
import { resetPasswordApi } from "../util/ApiUtil";

const ResetPassword = () => {
  const [open, setOpen] = useState(false);
  const { verificationCode: verificationToken = "" } = useParams();
  const navigate = useNavigate();

  const onFormSubmit = async (values, actions) => {
    const apiResponse = await resetPasswordApi(
      verificationToken,
      values.password,
    );

    if (apiResponse.status === 1) {
      toast.success("Your password has been reset.");
      navigate("/login");
    } else {
      actions.resetForm();
      toast.error(apiResponse.payLoad);
    }
  };

  const toggle = () => {
    setOpen((isOpen) => !isOpen);
  };

  const ResetPasswordSchema = Yup.object().shape({
    password: Yup.string()
      .matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])(?=.{8,})/,
        "Must contain 8 characters, one uppercase letter, one lowercase letter, one number, and one special character",
      )
      .min(PASSWORD_MIN_LENGTH, "Too Short!")
      .max(PASSWORD_MAX_LENGTH, "Too Long!")
      .required("Password cannot be blank"),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref("password"), null], "Passwords must match")
      .required("Please confirm your password"),
  });

  return (
    <Formik
      initialValues={{
        password: "",
        confirmPassword: "",
      }}
      validationSchema={ResetPasswordSchema}
      onSubmit={onFormSubmit}
    >
      <div className="flex flex-col items-center min-h-screen pt-6 sm:justify-center sm:pt-0">
        <div>
          <img
            alt=""
            className="h-20 w-20"
            src="https://cdn-icons-png.flaticon.com/512/4052/4052984.png"
          />
          <h3 className="text-4xl font-bold text-purple-800">
            Reset Account Password
          </h3>
        </div>
        <div className="w-full px-6 py-4 mt-6 overflow-hidden bg-white shadow-md sm:max-w-lg sm:rounded-lg">
          <Form>
            <div className="mt-4">
              <label
                className="block mb-2 text-left text-purple-700 text-md"
                htmlFor="password"
              >
                Enter your New Password
              </label>
              <div className="flex flex-row items-start">
                <Field
                  type={open ? "text" : "password"}
                  name="password"
                  placeholder="New Password"
                  className="block w-full mt-1 border-gray-300 rounded-md shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                />
                <button
                  type="button"
                  onClick={toggle}
                  aria-label={open ? "Hide password" : "Show password"}
                  className="text-2xl"
                >
                  {open ? <AiFillEyeInvisible /> : <AiFillEye />}
                </button>
              </div>
              <div className="text-xs italic text-red-600">
                <ErrorMessage name="password" />
              </div>
            </div>
            <div className="mt-4">
              <label
                className="block mb-2 text-left text-purple-700 text-md"
                htmlFor="confirmPassword"
              >
                Confirm Password
              </label>
              <div className="flex flex-row items-start">
                <Field
                  type={open ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Confirm Password"
                  className="block w-full mt-1 border-gray-300 rounded-md shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                />
                <button
                  type="button"
                  onClick={toggle}
                  aria-label={open ? "Hide password" : "Show password"}
                  className="text-2xl"
                >
                  {open ? <AiFillEyeInvisible /> : <AiFillEye />}
                </button>
              </div>
              <div className="text-xs italic text-red-600">
                <ErrorMessage name="confirmPassword" />
              </div>
            </div>

            <div className="flex items-center mt-4">
              <button
                type="submit"
                className="w-full px-4 py-2 tracking-wide text-white transition-colors duration-200 transform bg-purple-700 rounded-md hover:bg-purple-600 focus:outline-none focus:bg-purple-600"
              >
                Reset Password
              </button>
            </div>
          </Form>
          <div className="mt-4 text-grey-600">
            Don&apos;t have an account?{" "}
            <Link to="/signup" className="text-purple-600 hover:underline">
              Sign up
            </Link>
          </div>
          <div className="mt-4 text-grey-600">
            Already have an account?{" "}
            <Link to="/login" className="text-purple-600 hover:underline">
              Log in
            </Link>
          </div>
          <button
            type="button"
            onClick={() => navigate("/login")}
            className="mt-3 text-indigo-600 underline"
          >
            Back to login
          </button>
        </div>
      </div>
    </Formik>
  );
};

export default ResetPassword;
