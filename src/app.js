let apiUrl = "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent";
let apiKey = "YOUR_API_KEY";

let chatsStorage= JSON.parse(localStorage.getItem("chats")) || [];
//console.log(chatsStorage);


let sendbtn = document.querySelector('.sendbtn');
let clearChatBtn = document.querySelector('.clear-chat-btn');
let userInput = document.querySelector('.userInput');
let chatContainer = document.querySelector('.chat-container');

for(let i = 0; i < chatsStorage.length; i++ ){
   let message = document.createElement('div');
   
   if(chatsStorage[i].sender === "user"){
      message.innerHTML = chatsStorage[i].text;
      message.classList.add(
         'bg-[#5A5A5A]',
         'text-white',
         'text-xl',
         'px-4',
         'py-2',
         'mr-20',
         'rounded-full',
         'ml-auto',
         'mt-2',
         'w-fit',
         'mb-2'
         );
         
      }else{
         message.innerHTML = marked.parse(chatsStorage[i].text);
         message.classList.add(
            'bg-[#5A5A5A]',
            'text-white',
            'p-3',
            'rounded-lg',
            'max-w-[700px]',
            'break-words',
            'mb-2',
            'ml-56',
            'relative'
            );

            let copybtn = document.createElement('i');
            copybtn.classList.add(
               'fa-regular',
               'fa-copy',
               'text-gray-300',
               'hover:text-white',
               'absolute',
               'top-2',
               'right-2',
               'cursor-pointer'
            );
            message.append(copybtn)
         }
         chatContainer.append(message);
      }
      
async function getAIResponse(){
   let userPrompt = userInput.value;
   let userMessage = document.createElement('div');
   userMessage.classList.add(
      'bg-[#5A5A5A]',
      'text-white',
      'text-xl',
      'px-4',
      'py-2',
      'mr-20',
      'rounded-full',
      'ml-auto',
      'mt-2',
      'w-fit',
      'mb-2'
      );
      userMessage.innerText = userPrompt;
      chatContainer.append(userMessage);
      
      chatsStorage.push({
         sender: "user",
         text:userPrompt
      });

      localStorage.setItem(
         "chats",
         JSON.stringify(chatsStorage)
      ); 

      chatContainer.scrollTop = chatContainer.scrollHeight;
      userInput.value = "";

   let loadingMessage = document.createElement('div');
   loadingMessage.classList.add('ml-20');
   loadingMessage.innerText = "Thinking...";
   chatContainer.append(loadingMessage);

   sendbtn.disabled = true;

   sendbtn.classList.add('opacity-50');
   sendbtn.classList.add('cursor-not-allowed');

    let response = await fetch(`${apiUrl}?key=${apiKey}`, {
      method: "POST",
        
        headers: {
            "Content-Type": "application/json"
        },
    
        body: JSON.stringify({
            contents: [
               {
                  parts: [
                     {
                        text: userPrompt 
                     }
                  ]
               }
            ]
         }) 
    
    });
    
    let data = await response.json();
    if(data.candidates){
       let aiText = data.candidates[0].content.parts[0].text;
       console.log(aiText);
       
       loadingMessage.remove();

       let aiMessage = document.createElement('div');
       aiMessage.classList.add(
         'bg-[#5A5A5A]',
         'text-white',
         'p-3',
         'rounded-lg',
         'ml-56',
         'max-w-[700px]',
         'break-words',
         'mb-2',
         'relative'
      );
      let copybtn = document.createElement('i')
      //Icon from CDN
      copybtn.classList.add(
         'fa-regular',
         'fa-copy',
         'text-gray-300',
         'hover:text-white'
      );

      copybtn.classList.add(
         'absolute',
         'top-2',
         'right-2',
         'cursor-pointer'
      )
// <i class="fa-solid fa-check"></i>
      chatContainer.append(aiMessage);

      copybtn.addEventListener('click', () => {
         navigator.clipboard.writeText(aiText);
   
         copybtn.classList.remove('fa-copy');
         copybtn.classList.add('fa-solid fa-check', 'text-gray-300',
         'hover:text-white');
   
         setTimeout(()=>{
            copybtn.classList.remove('fa-solid fa-check', 'text-gray-300',
            'hover:text-white');
            copybtn.classList.add('fa-copy');
         }, 1500);
   
         console.log('clicked');
      });
      
      //Typing Animation
      let currentText = "";
      
      for(let i = 0; i < aiText.length; i++) {
         currentText += aiText[i];
         aiMessage.innerHTML = marked.parse(currentText);    
         
         chatContainer.scrollTop = chatContainer.scrollHeight;
         
         await new Promise(resolve => 
            setTimeout(resolve, 20)
            );
         } 
         aiMessage.append(copybtn)
         
      chatsStorage.push({
         sender: "ai",
         text: aiText
      }); 
   
      localStorage.setItem(
         "chats",
         JSON.stringify(chatsStorage)
      );

    }else{
      loadingMessage.remove();

      let errorMessage = document.createElement('div');
      errorMessage.classList.add(
         'bg-[#5A5A5A]',
         'text-white',
         'p-3',
         'rounded-lg',
         'ml-56',
         'max-w-[700px]',
         'break-words',
         'mb-2'
      ); 

      errorMessage.innerText = "Limit Exceeded";

      chatContainer.append(errorMessage);
    } 
    sendbtn.disabled = false; 
    sendbtn.classList.remove('opacity-50');
    sendbtn.classList.remove('cursor-not-allowed'); 
    console.log(data);
   }

   sendbtn.addEventListener('click', () =>{

      getAIResponse();
      
   })

   userInput.addEventListener('keydown', (e) => {
       if(e.key === "Enter"){
         getAIResponse();
      }
      
      })

   clearChatBtn.addEventListener('click', () =>{
      chatContainer.innerHTML = " ";
      localStorage.removeItem("chats");
      chatsStorage = [];
   })

   