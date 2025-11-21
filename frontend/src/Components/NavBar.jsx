//NavBar component
export default function NavBar({
    username,
    navImage,
}) {
    return (
        <nav className = "NavBar">
            <div className = "NavDiv">
                <div className = "NavUser">
                    <span>Hello, {username}</span>
                </div>
            </div>
            <div className = "NavDiv">
                <div className = "NavTitle">
                    <h3>Groceries App 🍑</h3>
                </div>
            </div>
            <div className = "NavDiv">
                <div className = "NavCart">
                    <img src={navImage} alt="" height = "25px"/>
                </div>
            </div>
        </nav>
    );
}