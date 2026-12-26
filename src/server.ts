import app from "./app"
import config from "./config"

async function main(){
    app.listen(config.port, () => {
        console.log(`Server is running at http://localhost:${config.port}`)
    })
}


main()