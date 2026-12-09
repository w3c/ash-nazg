
import React from "react";
import { Link } from "react-router";
import MessageActions from "../../actions/messages";

require("isomorphic-fetch");
let utils = require("../../application/utils")
,   pp = utils.pathPrefix()
;


export default class UserLine extends React.Component {
    constructor (props) {
        super(props);
        this.state = { admin: props.admin, blanket: props.blanket };
    }
    setRole (role, grant, successMessage, failureMessage) {
        this.refs[role].disabled = true;
        fetch(
            pp + "api/user/" + this.props.username + "/" + role
        ,   {
                method:     grant ? "put" : "delete"
            ,   headers:    { "Content-Type": "application/json" }
            ,   body:       "{}"
            ,   credentials: "include"
            }
        )
        .then(utils.jsonHandler)
        .then((data) => {
            this.refs[role].disabled = false;
            if (data.ok) {
                MessageActions.success(successMessage);
                return this.setState({ [role]: grant });
            }
            MessageActions.error(failureMessage + data.error);
        })
        .catch(utils.catchHandler)
        ;
    }
    makeAdmin () {
        this.setRole("admin", true, "User turned into admin.", "Failure to set admin flag on user: ");
    }
    removeAdmin () {
        this.setRole("admin", false, "Admin role removed from user.", "Failure to remove admin flag from user: ");
    }
    makeBlanket () {
        this.setRole("blanket", true, "User given blanket contribution rights.", "Failure to set blanket flag on user: ");
    }
    removeBlanket () {
        this.setRole("blanket", false, "Blanket contribution rights removed from user.", "Failure to remove blanket flag from user: ");
    }
    render () {
        let props = this.props
        ,   st = this.state
        ,   makeAdmin = ""
        ,   makeBlanket = ""
        ,   tdStyle = { paddingRight: "20px" }
        ,   name
        ,   pic
        ;
        if (st.admin) makeAdmin = <button onClick={this.removeAdmin.bind(this)} ref="admin">Remove admin</button>;
        else makeAdmin = <button onClick={this.makeAdmin.bind(this)} ref="admin">Make admin</button>;
        if (st.blanket) makeBlanket = <button onClick={this.removeBlanket.bind(this)} ref="blanket">Remove blanket</button>;
        else makeBlanket = <button onClick={this.makeBlanket.bind(this)} ref="blanket">Blanket</button>;
        if (props.email) name = <a href={"mailto:" + props.email}>{props.displayName}</a>;
        else name = props.displayName;
        if (props.pic) pic = <img src={props.pic} alt={props.displayName} width="46"/>;
        return  <tr className={st.admin ? "admin" : ""}>
                    <td>{pic}</td>
                    <td style={tdStyle}>{name}</td>
                    <td style={tdStyle}><a href={"https://github.com/" + props.username} target="_blank">{"@" + props.username}</a></td>
                    <td style={tdStyle}>{props.groups ? Object.keys(props.groups).join(", ") : "none"}</td>
                    <td style={tdStyle}>{props.affiliation || "none"}</td>
                    <td style={tdStyle}>{props.w3cid || "none"}</td>
                    <td>
                        {makeAdmin}
                        {" "}
                        {makeBlanket}
                        {" "}
                        <Link to={`${pp}admin/user/${props.username}`} className="button">Edit</Link>
                    </td>
                </tr>
        ;
    }
}
