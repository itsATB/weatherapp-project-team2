import axios from "axios";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";
import { useNavigate, useParams } from "react-router-dom";
import { API_BASE_URL } from "../common/constants";

const emailVerificationSchema = Yup.object({
  verificationCode: Yup.string().required("Verification code is required"),
});

const VerifyEmail = () => {
  const { verificationCode = "" } = useParams();
  const navigate = useNavigate();

  const onFormSubmit = async (values, { setSubmitting }) => {
    try {
      await axios.get(`${API_BASE_URL}/user/verify/email`, {
        headers: {
          Authorization: `Bearer ${values.verificationCode}`,
        },
      });
      toast.success("Your email has been verified.");
      navigate("/login");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to verify your email. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-5">
      <div className="max-w-xl p-8 text-center text-purple-800 bg-white shadow-xl rounded-3xl">
        <h1 className="text-2xl">Thanks for signing up!</h1>

        <p className="mt-4">We're happy you're here.</p>
        <p className="mt-2">Your verification code is below:</p>

        <Formik
          initialValues={{ verificationCode }}
          validationSchema={emailVerificationSchema}
          onSubmit={onFormSubmit}
          enableReinitialize
        >
          <Form>
            <div className="mt-4">
              <Field
                type="text"
                name="verificationCode"
                className="block w-full mt-1 border border-gray-500 rounded-md shadow-sm"
              />

              <ErrorMessage
                name="verificationCode"
                component="div"
                className="mt-1 text-xs italic text-red-600"
              />

              <button
                type="submit"
                className="px-4 py-2 mt-4 text-white bg-indigo-600 rounded"
              >
                Verify Email
              </button>
            </div>
          </Form>
        </Formik>

        <p className="mt-4">Note: The verification code is valid for 24 hours.</p>

        <button
          type="button"
          onClick={() => navigate("/login")}
          className="mt-3 text-indigo-600 underline"
        >
          Back to login
        </button>
      </div>
    </div>
  );
};

export default VerifyEmail;
